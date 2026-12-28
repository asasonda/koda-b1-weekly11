import request from "./api";

const adminApi = {
  getUsers: async (params = {}) => {
    const query = new URLSearchParams();

    if (params.keyword) query.set("keyword", params.keyword);
    if (params.role) query.set("role", params.role);
    if (
      params.active !== undefined &&
      params.active !== null &&
      params.active !== ""
    ) {
      query.set("active", params.active);
    }

    query.set("page", params.page ?? 0);
    query.set("size", params.size ?? 10);

    const response = await request(`/api/v1/users/search?${query.toString()}`);

    return response.json();
  },

  getSupportTeams: async () => {
    const response = await request("/api/v1/support-team");
    return response.json();
  },

  getCategories: async () => {
    const response = await request("/api/v1/category");
    return response.json();
  },

  getAuditLogs: async (params = {}) => {
    const query = new URLSearchParams({
      page: params.page ?? 0,
      size: params.size ?? 10,
    }).toString();

    const response = await request(`/api/v1/admin/audit-logs?${query}`);
    return response.json();
  },

  getRecentAuditEvent: async () => {
    const response = await request("/api/v1/admin/audit-logs?page=0&size=1");
    return response.json();
  },

  getUserById: async (id) => {
    const response = await request(`/api/v1/users/${id}`);
    return response.json();
  },

  changeUserActive: async (id, active) => {
    const response = await request(`/api/v1/users/${id}/active`, {
      method: "PATCH",
      body: JSON.stringify({ active }),
    });
    return response.json();
  },

  replaceUserRoles: async (id, roles) => {
    const response = await request(`/api/v1/users/${id}/roles`, {
      method: "PUT",
      body: JSON.stringify({ roles }),
    });
    return response.json();
  },

  searchSupportTeams: async (params = {}) => {
    const query = new URLSearchParams();

    if (params.keyword) {
      query.set("keyword", params.keyword);
    }

    if (
      params.active !== undefined &&
      params.active !== null &&
      params.active !== ""
    ) {
      query.set("active", params.active);
    }

    query.set("page", params.page ?? 0);
    query.set("size", params.size ?? 10);

    const response = await request(
      `/api/v1/support-team/search?${query.toString()}`,
    );

    return response.json();
  },

  createSupportTeam: async (data) => {
    const response = await request("/api/v1/support-team", {
      method: "POST",
      body: JSON.stringify(data),
    });

    return response.json();
  },

  getSupportTeamById: async (id) => {
    const response = await request(`/api/v1/support-team/${id}`);
    return response.json();
  },

  getSupportTeamMembers: async (params = {}) => {
    const query = new URLSearchParams();

    query.set("supportTeamId", params.supportTeamId);
    query.set("page", params.page ?? 0);
    query.set("size", params.size ?? 10);
    query.set("sortBy", params.sortBy ?? "joinedAt");
    query.set("direction", params.direction ?? "DESC");

    if (params.memberRole) {
      query.set("memberRole", params.memberRole);
    }

    if (
      params.isActive !== undefined &&
      params.isActive !== null &&
      params.isActive !== ""
    ) {
      query.set("isActive", params.isActive);
    }

    if (params.userId) {
      query.set("userId", params.userId);
    }

    const response = await request(
      `/api/v1/support-team-member?${query.toString()}`,
    );

    return response.json();
  },

  updateSupportTeam: async (id, data) => {
    const response = await request(`/api/v1/support-team/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });

    return response.json();
  },

  changeSupportTeamMemberActive: async (id, active) => {
    const response = await request(`/api/v1/support-team-member/${id}/active`, {
      method: "PATCH",
      body: JSON.stringify({ active }),
    });

    return response.json();
  },

  createSupportTeamMember: async (data) => {
    const response = await request("/api/v1/support-team-member", {
      method: "POST",
      body: JSON.stringify(data),
    });

    return response.json();
  },

  searchCategories: async (params = {}) => {
    const query = new URLSearchParams();

    if (params.keyword) query.set("keyword", params.keyword);
    if (params.supportTeamId) query.set("supportTeamId", params.supportTeamId);

    if (
      params.requiresApproval !== undefined &&
      params.requiresApproval !== ""
    ) {
      query.set("requiresApproval", params.requiresApproval);
    }

    if (params.isActive !== undefined && params.isActive !== "") {
      query.set("isActive", params.isActive);
    }

    query.set("page", params.page ?? 0);
    query.set("size", params.size ?? 10);
    query.set("sortBy", params.sortBy ?? "name");
    query.set("direction", params.direction ?? "ASC");

    const response = await request(
      `/api/v1/category/search?${query.toString()}`,
    );

    return response.json();
  },

  createCategory: async (data) => {
    const response = await request("/api/v1/category", {
      method: "POST",
      body: JSON.stringify(data),
    });

    return response.json();
  },

  updateCategory: async (id, data) => {
    const response = await request(`/api/v1/category/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });

    return response.json();
  },

  getCategoryById: async (id) => {
    const response = await request(`/api/v1/category/${id}`);
    return response.json();
  },

  searchAuditLogs: async (params = {}) => {
    const query = new URLSearchParams();

    if (params.keyword) {
      query.set("keyword", params.keyword);
    }

    if (params.action) {
      query.set("action", params.action);
    }

    if (params.entityType) {
      query.set("entityType", params.entityType);
    }

    if (params.actorId) {
      query.set("actorId", params.actorId);
    }

    if (params.startDate) {
      query.set("startDate", params.startDate);
    }

    if (params.endDate) {
      query.set("endDate", params.endDate);
    }

    query.set("page", params.page ?? 0);
    query.set("size", params.size ?? 10);
    query.set("sort", params.sort ?? "createdAt,desc");

    const response = await request(
      `/api/v1/admin/audit-logs/search?${query.toString()}`,
    );

    return response.json();
  },

  getTicketReport: async (params = {}) => {
    const query = new URLSearchParams();
    query.set("page", params.page ?? 0);
    query.set("size", params.size ?? 10);

    const response = await request(
      `/api/v1/admin/reports/tickets?${query.toString()}`,
    );

    return response.json();
  },

  exportTicketReport: async () => {
    return request("/api/v1/admin/reports/tickets/csv", {
      headers: {
        Accept: "text/csv",
      },
    });
  },

  getApprovalReport: async (params = {}) => {
    const query = new URLSearchParams();
    query.set("page", params.page ?? 0);
    query.set("size", params.size ?? 10);

    const response = await request(
      `/api/v1/admin/reports/approvals?${query.toString()}`,
    );

    return response.json();
  },

  exportApprovalReport: async () => {
    return request("/api/v1/admin/reports/approvals/csv", {
      headers: {
        Accept: "text/csv",
      },
    });
  },
};

export default adminApi;
