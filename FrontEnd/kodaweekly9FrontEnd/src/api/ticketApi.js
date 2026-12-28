import request from "./api";

const ticketApi = {
  createTicket: async (data) => {
    const response = await request("/api/v1/ticket", {
      method: "POST",
      body: JSON.stringify(data),
    });

    return response.json();
  },

  uploadAttachment: async (ticketId, file) => {
    const formData = new FormData();
    formData.append("file", file);

    const response = await request(`/api/v1/ticket/${ticketId}/attachments`, {
      method: "POST",
      body: formData,
    });

    return response.json();
  },
};

export default ticketApi;
