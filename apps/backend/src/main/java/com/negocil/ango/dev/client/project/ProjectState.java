package com.negocil.ango.dev.client.project;

import com.negocil.ango.dev.common.project.FlowVersion;
import com.negocil.ango.dev.common.project.Project;

/** O projecto com a sua última publicação, que pode não existir. */
public record ProjectState(Project project, FlowVersion published) {
}
