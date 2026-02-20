const axios = require("axios");

const BASE_URL = process.env.INFRA_BASE_URL;
const TIMEOUT_MS = 3000;
const MAX_RETRIES = 3;

const http = axios.create({
  baseURL: BASE_URL,
  timeout: TIMEOUT_MS,
});

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function shouldRetry(error) {

  if (error.code === "ECONNABORTED") return true;

  if (!error.response) return true;

  const status = error.response.status;

  if (status >= 500 || status === 429) return true;

  return false;
}

async function retryRequest(fn, retries = MAX_RETRIES) {
  let lastError;

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;

      if (!shouldRetry(err) || attempt === retries) {
        break;
      }

      console.warn(
        `Infra request failed (attempt ${attempt}/${retries})`
      );
      await sleep(attempt * 500);
    }
  }

  throw lastError;
}

async function getAvailableSkus() {
  return retryRequest(async () => {
    const res = await http.get("/v1/skus");
    return res.data;
  });
}

async function provisionServer(sku) {
  return retryRequest(async () => {
    const res = await http.post(`/v1/resources/`, { sku });
    return res.data;
  });
}

async function changePowerState(infraResourceId, action) {
  return retryRequest(async () => {
    const res = await http.post(
      `/v1/resources/${infraResourceId}/power`,
      { action }
    );

    return res.data;
  });
}

module.exports = {
  getAvailableSkus,
  provisionServer,
  changePowerState,
};
