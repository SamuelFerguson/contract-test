const axios = require('axios');

class UserApiClient {
  constructor(baseUrl) {
    this.baseUrl = baseUrl;
  }

  async getUser(id) {
    const response = await axios.get(`${this.baseUrl}/users/${id}`);
    return response.data;
  }

  async createUser(user) {
    const response = await axios.post(`${this.baseUrl}/users`, user);
    return response.data;
  }
}

module.exports = UserApiClient;
