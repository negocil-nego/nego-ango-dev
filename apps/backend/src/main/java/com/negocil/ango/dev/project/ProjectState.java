package com.negocil.ango.dev.project;

/** O projecto com a sua última publicação, que pode não existir. */
public record ProjectState(Project project, FlowVersion published) {
}
