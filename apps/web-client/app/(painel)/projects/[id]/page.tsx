import { FlowConnector, ProjectSwitcher } from "@nego-ango/flow-editor";
import { AccountMenu } from "../../_panel/AccountMenu";
import { HomeLink } from "../../_panel/HomeLink";

export default function FlowPage() {
  return (
    <FlowConnector
      start={
        <>
          <HomeLink compact />
          <ProjectSwitcher basePath="/projects" />
        </>
      }
      end={<AccountMenu />}
    />
  );
}
