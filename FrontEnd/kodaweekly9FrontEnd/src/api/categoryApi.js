import request from "./api";

const categoryApi = {
  getCategories: async () => {
    const response = await request("/api/v1/category");
    return response.json();
  },
};

export default categoryApi;