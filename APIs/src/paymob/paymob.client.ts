import axios from "axios";

const PAYMOB_BASE = "https://accept.paymob.com";

export const paymobHttp = axios.create({
  baseURL: PAYMOB_BASE,
  timeout: 20000,
});
