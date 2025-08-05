const axios = require('axios');

class NafathService {
  constructor() {
    this.baseURL = process.env.NAFATH_API_URL;
    this.clientId = process.env.NAFATH_CLIENT_ID;
    this.clientSecret = process.env.NAFATH_CLIENT_SECRET;
  }

  async getAccessToken() {
    const response = await axios.post(`${this.baseURL}/oauth/token`, {
      grant_type: 'client_credentials',
      client_id: this.clientId,
      client_secret: this.clientSecret
    });
    return response.data.access_token;
  }

  async initiateVerification(nationalId) {
    const token = await this.getAccessToken();
    const response = await axios.post(`${this.baseURL}/api/v1/verify`, {
      national_id: nationalId,
      callback_url: `${process.env.FRONTEND_URL}/nafath/callback`
    }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  }

  async checkStatus(transactionId) {
    const token = await this.getAccessToken();
    const response = await axios.get(`${this.baseURL}/api/v1/verify/${transactionId}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  }
}

module.exports = new NafathService();