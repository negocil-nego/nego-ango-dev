"use client";

import {
  Background,
  Controls,
  ReactFlow,
  ReactFlowProvider,
  useEdgesState,
  useNodesState,
  useReactFlow,
} from "@xyflow/react";
import type { Edge } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { FlowView } from "@nego-ango/react";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { DragEvent } from "react";
import type { Catalog, FlowGraph, Project } from "@nego-ango/web-core";
import {
  Badge,
  Button,
  Dialog,
  Loading,
  Notice,
  api,
  errorMessage,
  fieldErrorsOf,
  useApi,
} from "@nego-ango/web-core";
import {
  START_ID,
  fromGraph,
  isGroup,
  newGroupNode,
  newServiceNode,
  nextPosition,
  startEdge,
  toGraph,
} from "./graph";
import type { EditorNode, GroupData } from "./graph";
import { Inspector } from "./inspector";
import { EditorContext, nodeTypes } from "./nodes";
import type { EditorContextValue } from "./nodes";
import { Palette, acceptDrag, readDragItem } from "./palette";
import type { DragItem } from "./palette";
import { useProjectId } from "./projects/ProjectNav";

/** Editor do fluxo de um projecto, usado pelo web-client e pelo web-admin. */
export function FlowEditor({ projectId }: { projectId: string }) {
  const project = useApi<Project>(`/client/projects/${projectId}`);
  const catalog = useApi<Catalog>("/client/catalog");
  const error = project.error ?? catalog.error;

  if (error) {
    return (
      <div className="p-6">
        <Notice>{errorMessage(error)}</Notice>
      </div>
    );
  }
  if (!project.data || !catalog.data) return <Loading />;

  return (
    <ReactFlowProvider>
      <Editor
        key={project.data.id}
        project={project.data}
        catalog={catalog.data}
        onProjectChange={(next) => void project.mutate(next, { revalidate: false })}
      />
    </ReactFlowProvider>
  );
}

const fitOptions = { maxZoom: 1, padding: 0.2 };

type Result = { tone: "good" | "bad"; text: string };

function Editor({
  project,
  catalog,
  onProjectChange,
}: {
  project: Project;
  catalog: Catalog;
  onProjectChange: (project: Project) => void;
}) {
  const [initial] = useState(() => fromGraph(project.draft));
  const [nodes, setNodes, onNodesChange] = useNodesState<EditorNode>(initial.nodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>(initial.edges);
  const [selectedService, setSelectedService] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [preview, setPreview] = useState(false);
  const { screenToFlowPosition, fitView } = useReactFlow();

  const graph = useMemo(() => toGraph(nodes, edges), [nodes, edges]);
  const [savedGraph, setSavedGraph] = useState(() =>
    JSON.stringify(toGraph(initial.nodes, initial.edges)),
  );
  const dirty = JSON.stringify(graph) !== savedGraph;

  const services = useMemo(
    () => new Map([...catalog.ownServices, ...catalog.services].map((item) => [item.id, item])),
    [catalog],
  );

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const updateGroup = useCallback(
    (groupId: string, change: (data: GroupData) => GroupData) =>
      setNodes((current) =>
        current.map((node) =>
          node.id === groupId && isGroup(node) ? { ...node, data: change(node.data) } : node,
        ),
      ),
    [setNodes],
  );

  const selectGroup = useCallback(
    (groupId: string) =>
      setNodes((current) => current.map((node) => ({ ...node, selected: node.id === groupId }))),
    [setNodes],
  );

  const addService = useCallback(
    (groupId: string, serviceId: string) => {
      const service = services.get(serviceId);
      if (!service) return;
      updateGroup(groupId, (data) =>
        data.services.some((node) => node.serviceId === serviceId)
          ? data
          : { ...data, services: [...data.services, newServiceNode(serviceId, service.forms)] },
      );
    },
    [services, updateGroup],
  );

  function addGroup(item: DragItem, position: { x: number; y: number }) {
    const service = item.kind === "service" ? services.get(item.serviceId) : undefined;
    const name = item.kind === "group" ? item.name : (service?.groupName ?? "Grupo");
    const group = newGroupNode(name === "Grupo vazio" ? "Novo grupo" : name, position);
    if (service) group.data.services = [newServiceNode(service.id, service.forms)];
    setNodes((current) => [
      ...current.map((node) => ({ ...node, selected: false })),
      { ...group, selected: true },
    ]);
    setEdges((current) => [...current, startEdge(group.id)]);
    setSelectedService(null);
  }

  const selectedGroup = nodes.find((node) => isGroup(node) && node.selected);
  const group = selectedGroup && isGroup(selectedGroup) ? selectedGroup : null;
  const serviceNode = group?.data.services.find(({ id }) => id === selectedService) ?? null;

  /** Um clique na paleta junta o serviço ao grupo seleccionado, se houver um. */
  function addFromClick(item: DragItem) {
    if (item.kind === "service" && group) addService(group.id, item.serviceId);
    else {
      addGroup(item, nextPosition(nodes));
      void fitView(fitOptions);
    }
  }

  const context = useMemo<EditorContextValue>(
    () => ({
      services,
      selectedService,
      selectService: (groupId, nodeId) => {
        selectGroup(groupId);
        setSelectedService(nodeId);
      },
      dropOnGroup: (groupId, item) => {
        if (item.kind === "service") addService(groupId, item.serviceId);
      },
    }),
    [services, selectedService, selectGroup, addService],
  );

  async function run(action: () => Promise<string>) {
    setBusy(true);
    setResult(null);
    try {
      setResult({ tone: "good", text: await action() });
    } catch (error) {
      const incomplete = Object.keys(fieldErrorsOf(error)).length > 0;
      setResult({
        tone: "bad",
        text: incomplete
          ? "Há um formulário ou campo sem nome, ou com uma chave inválida."
          : errorMessage(error),
      });
    } finally {
      setBusy(false);
    }
  }

  async function save() {
    const saved = await api<Project>(`/client/projects/${project.id}/draft`, "PUT", {
      graph,
      revision: project.draftRevision,
    });
    setSavedGraph(JSON.stringify(graph));
    onProjectChange(saved);
  }

  return (
    <EditorContext value={context}>
      <div className="flex flex-wrap items-center gap-3 border-b border-line bg-surface px-4 py-2">
        <h1 className="min-w-0 truncate font-semibold">{project.name}</h1>
        <PublishState project={project} dirty={dirty} />
        <div className="ml-auto flex flex-wrap gap-2">
          <Button small onClick={() => setPreview(true)}>
            Pré-visualizar
          </Button>
          <Button
            small
            disabled={busy || !dirty}
            onClick={() =>
              void run(async () => {
                await save();
                return "Rascunho guardado.";
              })
            }
          >
            Guardar
          </Button>
          <Button
            small
            variant="primary"
            disabled={busy || (!dirty && !project.unpublishedChanges)}
            onClick={() =>
              void run(async () => {
                if (dirty) await save();
                const published = await api<Project>(`/client/projects/${project.id}/publish`, "POST");
                onProjectChange(published);
                return `Versão ${published.publishedVersion} publicada. Já está nos SDKs.`;
              })
            }
          >
            Publicar
          </Button>
        </div>
      </div>
      {result && (
        <div className="px-4 pt-3">
          <Notice tone={result.tone}>{result.text}</Notice>
        </div>
      )}
      <div className="grid flex-1 grid-cols-1 lg:min-h-0 lg:basis-0 lg:grid-cols-[16rem_1fr_20rem] lg:grid-rows-[minmax(0,1fr)]">
        <div className="max-h-72 overflow-y-auto border-b border-line lg:max-h-none lg:border-r lg:border-b-0">
          <Palette catalog={catalog} onAdd={addFromClick} />
        </div>
        <div
          className="relative h-[60dvh] lg:h-auto"
          onDragOver={acceptDrag}
          onDrop={(event: DragEvent) => {
            const item = readDragItem(event);
            if (!item) return;
            event.preventDefault();
            addGroup(item, screenToFlowPosition({ x: event.clientX, y: event.clientY }));
          }}
        >
          <ReactFlow
            nodes={nodes}
            edges={edges}
            nodeTypes={nodeTypes}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={({ source, target }) => {
              if (source !== START_ID) return;
              setEdges((current) =>
                current.some((edge) => edge.target === target)
                  ? current
                  : [...current, startEdge(target)],
              );
            }}
            onNodeClick={() => setSelectedService(null)}
            onPaneClick={() => setSelectedService(null)}
            fitView
            fitViewOptions={fitOptions}
            deleteKeyCode={["Backspace", "Delete"]}
          >
            <Background />
            <Controls showInteractive={false} />
          </ReactFlow>
          {nodes.length === 1 && (
            <p className="pointer-events-none absolute inset-x-0 bottom-10 text-center text-sm text-muted">
              Arraste um serviço para aqui para começar.
            </p>
          )}
        </div>
        <aside
          aria-label="Detalhes"
          className="overflow-y-auto border-t border-line bg-surface lg:border-t-0 lg:border-l"
        >
          {group ? (
            <Inspector
              key={group.id}
              group={group}
              serviceNode={serviceNode}
              services={services}
              catalog={catalog}
              onChangeGroup={(data) => updateGroup(group.id, () => data)}
              onRemoveGroup={() => {
                setNodes((current) => current.filter(({ id }) => id !== group.id));
                setEdges((current) => current.filter(({ target }) => target !== group.id));
              }}
              onSelectService={setSelectedService}
            />
          ) : (
            <p className="p-4 text-sm text-muted">
              Clique num grupo ou num serviço do quadro para o alterar.
            </p>
          )}
        </aside>
      </div>
      {preview && (
        <Dialog title="Como aparece na aplicação" onClose={() => setPreview(false)}>
          <Preview project={project} graph={graph} services={services} />
          <div className="mt-6 flex justify-end">
            <Button onClick={() => setPreview(false)}>Fechar</Button>
          </div>
        </Dialog>
      )}
    </EditorContext>
  );
}

function PublishState({ project, dirty }: { project: Project; dirty: boolean }) {
  if (dirty) return <Badge tone="warn">Por guardar</Badge>;
  if (project.publishedVersion === null) return <Badge>Nunca publicado</Badge>;
  if (project.unpublishedChanges) return <Badge tone="warn">Alterações por publicar</Badge>;
  return <Badge tone="good">Versão {project.publishedVersion} publicada</Badge>;
}

/** Usa o componente do SDK, por isso mostra as mesmas telas que o cliente final vai ver. */
function Preview({
  project,
  graph,
  services,
}: {
  project: Project;
  graph: FlowGraph;
  services: EditorContextValue["services"];
}) {
  const groups = graph.groups
    .filter(({ connected }) => connected)
    .sort((a, b) => a.y - b.y || a.x - b.x)
    .map((group) => ({
      id: group.id,
      name: group.name,
      services: group.services.map((node) => ({
        id: node.serviceId,
        name: services.get(node.serviceId)?.name ?? "Serviço indisponível",
        logo: services.get(node.serviceId)?.logo,
        forms: node.forms,
      })),
    }));
  return (
    <FlowView
      project={{ id: project.id, name: project.name, groups }}
      baseUrl={process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:8080"}
      onSubmit={async () => ({ submissionId: "pre-visualizacao" })}
    />
  );
}

/** O editor do projecto que está no endereço da página. */
export function CurrentFlowEditor() {
  return <FlowEditor projectId={useProjectId()} />;
}
