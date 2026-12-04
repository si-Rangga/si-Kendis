// js/api.js
const GAS_WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbwI3Up-W65U9HYySLGUIFjhTMljfhuPdUby_pSVYssNby7zO-hCCqyDZmbPSOTMjjCqPA/exec'; // URL berakhiran /exec

const AuthStore = {
  setSession(token, user) {
    sessionStorage.setItem('sikendis_token', token);
    sessionStorage.setItem('sikendis_user', JSON.stringify(user));
  },
  getToken() {
    return sessionStorage.getItem('sikendis_token') || '';
  },
  getUser() {
    const raw = sessionStorage.getItem('sikendis_user');
    return raw ? JSON.parse(raw) : null;
  },
  clear() {
    sessionStorage.removeItem('sikendis_token');
    sessionStorage.removeItem('sikendis_user');
  }
};

async function callApi(action, payload = {}, includeToken = true) {
  const body = { action, payload };
  if (includeToken) {
    body.token = AuthStore.getToken();
  }

  const response = await fetch(GAS_WEB_APP_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    throw new Error(`HTTP Error ${response.status}`);
  }

  const result = await response.json();
  if (result.status !== 'success') {
    if (result.message && result.message.toLowerCase().includes('sesi tidak valid')) {
      AuthStore.clear();
      window.location.reload();
    }
    throw new Error(result.message || 'Terjadi kesalahan pada server.');
  }

  return result.data;
}

const Api = {
    login: (username, password) =>
        callApi('login', { username, password }, false),
    getVehicles: () =>
        callApi('getVehicles', {}),
    getTaxAlerts: (daysThreshold = 30) =>
        callApi('getTaxAlerts', { daysThreshold }),
    getUsers: () =>
        callApi('getUsers', {}),
    saveVehicle: (payload) =>
        callApi('saveVehicle', payload),
    createMutation: (payload) =>
        callApi('createMutation', payload),
    getMutations: () =>
        callApi('getMutations', {}),
    getAllUsers: () =>
      callApi('getAllUsers', {}),
    saveUser: (payload) =>
      callApi('saveUser', payload),
    recordTaxPayment: (payload) =>
      callApi('recordTaxPayment', payload),
    getServices: () =>
      callApi('getServices', {}),
    createService: (payload) =>
      callApi('createService', payload),
    updateServiceStatus: (payload) =>
      callApi('updateServiceStatus', payload),
    getLoans: () =>
      callApi('getLoans', {}),
    createLoan: (payload) =>
      callApi('createLoan', payload),
    createPublicLoan: (payload) =>
      callApi('createPublicLoan', payload, false),
    updateLoanStatus: (payload) =>
      callApi('updateLoanStatus', payload)
};
