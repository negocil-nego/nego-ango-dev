import { EmptyState, Loading, Notice, errorMessage } from "@nego-ango/web-core";

interface PageStateProps {
  /** O erro de uma acção, que aparece mesmo com a lista já lida. */
  failure?: string;
  error?: unknown;
  loading: boolean;
  empty?: string | false;
}

/** O que mostrar em vez de uma lista, ou por cima dela: erro, espera ou lista vazia. */
export function PageState({ failure, error, loading, empty }: PageStateProps) {
  return (
    <>
      {(failure || error !== undefined) && (
        <div className="mb-4">
          <Notice>{failure ?? errorMessage(error)}</Notice>
        </div>
      )}
      {loading && error === undefined && <Loading />}
      {empty && <EmptyState title={empty} />}
    </>
  );
}
