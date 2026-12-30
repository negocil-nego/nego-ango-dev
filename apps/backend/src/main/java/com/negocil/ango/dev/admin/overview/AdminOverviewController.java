package com.negocil.ango.dev.admin.overview;

import com.negocil.ango.dev.admin.catalog.PlatformCatalog;
import com.negocil.ango.dev.admin.config.Requires;
import com.negocil.ango.dev.admin.overview.Overview.GroupUsage;
import com.negocil.ango.dev.admin.overview.Overview.ServiceProjects;
import com.negocil.ango.dev.admin.overview.Overview.Totals;
import com.negocil.ango.dev.admin.project.ProjectListing;
import com.negocil.ango.dev.common.auth.Permission;
import com.negocil.ango.dev.common.auth.User;
import com.negocil.ango.dev.common.auth.UserRepository;
import com.negocil.ango.dev.common.auth.UserResponse;
import com.negocil.ango.dev.common.catalog.ServiceGroupRepository;
import com.negocil.ango.dev.common.catalog.ServiceResponse;
import com.negocil.ango.dev.common.project.ProjectStatus;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/overview")
class AdminOverviewController {

	private static final int LATEST = 10;

	private final UserRepository users;

	private final ServiceGroupRepository groups;

	private final PlatformCatalog catalog;

	private final ProjectListing projects;

	private final ServiceUsage usage;

	AdminOverviewController(UserRepository users, ServiceGroupRepository groups, PlatformCatalog catalog,
			ProjectListing projects, ServiceUsage usage) {
		this.users = users;
		this.groups = groups;
		this.catalog = catalog;
		this.projects = projects;
		this.usage = usage;
	}

	@GetMapping
	@Requires(Permission.OVERVIEW_VIEW)
	Overview overview(@AuthenticationPrincipal User admin) {
		List<ServiceResponse> services = catalog.all();
		List<GroupUsage> byGroup = usageByGroup(services);
		Map<ProjectStatus, Long> byStatus = projects.totals();
		long total = byStatus.values().stream().mapToLong(Long::longValue).sum();
		return new Overview(new Totals(users.count(), byGroup.size(), services.size(), total), byStatus, byGroup,
				admin.can(Permission.USERS_VIEW) ? latestUsers() : null,
				admin.can(Permission.PROJECTS_VIEW) ? projects.list("", null, 0, LATEST).getContent() : null);
	}

	private List<UserResponse> latestUsers() {
		return users.findAll(PageRequest.of(0, LATEST, Sort.by("id").descending()))
			.map(UserResponse::of)
			.getContent();
	}

	private List<GroupUsage> usageByGroup(List<ServiceResponse> services) {
		Map<UUID, Long> projectsByService = usage.projectsByService();
		return groups.findAllByOrderByPositionAscNameAsc()
			.stream()
			.map((group) -> new GroupUsage(group.getUuid(), group.getName(), services.stream()
				.filter((service) -> service.groupId().equals(group.getUuid()))
				.map((service) -> new ServiceProjects(service.id(), service.name(), service.logo(),
						projectsByService.getOrDefault(service.id(), 0L)))
				.sorted(Comparator.comparingLong(ServiceProjects::projects)
					.reversed()
					.thenComparing(ServiceProjects::name))
				.toList()))
			.toList();
	}

}
