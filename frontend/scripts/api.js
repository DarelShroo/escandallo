import { API_CONFIG } from './env.js';

/**
 * Cliente API para manejar peticiones HTTP de manera centralizada.
 * Implementa inyección automática de tokens y manejo de errores.
 */
class ApiClient {
    constructor(baseUrl) {
        this.baseUrl = baseUrl;
    }

    /**
     * Realiza una petición HTTP genérica.
     * @param {string} endpoint - El endpoint de la API (ej. '/productos').
     * @param {string} [method='GET'] - El método HTTP.
     * @param {Object|FormData|null} [data=null] - Los datos a enviar en el cuerpo.
     * @param {Object} [customHeaders={}] - Cabeceras personalizadas adicionales.
     * @returns {Promise<any>} La respuesta de la API parseada.
     * @throws {Error} Si la petición falla.
     */
    async request(endpoint, method = 'GET', data = null, customHeaders = {}) {
        const url = `${this.baseUrl}${endpoint}`;
        const headers = {
            ...customHeaders,
        };


        const token = localStorage.getItem('authToken');
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }


        if (!(data instanceof FormData)) {
            headers['Content-Type'] = 'application/json';
        }

        const config = {
            method,
            headers,
        };

        if (data) {
            config.body = (data instanceof FormData) ? data : JSON.stringify(data);
        }

        try {
            const response = await fetch(url, config);

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.message || `Error ${response.status}: ${response.statusText}`);
            }

            if (response.status === 204) {
                return null;
            }

            const text = await response.text();
            return text ? JSON.parse(text) : {};
        } catch (error) {
            console.error('API Request Failed:', error);
            throw error;
        }
    }

    /**
     * Realiza una petición GET.
     * @param {string} endpoint - Endpoint de la API.
     * @param {Object} [headers={}] - Cabeceras opcionales.
     * @returns {Promise<any>} Respuesta.
     */
    get(endpoint, headers = {}) {
        return this.request(endpoint, 'GET', null, headers);
    }

    /**
     * Realiza una petición POST.
     * @param {string} endpoint - Endpoint de la API.
     * @param {Object} data - Datos a enviar.
     * @param {Object} [headers={}] - Cabeceras opcionales.
     * @returns {Promise<any>} Respuesta.
     */
    post(endpoint, data, headers = {}) {
        return this.request(endpoint, 'POST', data, headers);
    }

    /**
     * Realiza una petición PUT.
     * @param {string} endpoint - Endpoint de la API.
     * @param {Object} data - Datos a actualizar.
     * @param {Object} [headers={}] - Cabeceras opcionales.
     * @returns {Promise<any>} Respuesta.
     */
    put(endpoint, data, headers = {}) {
        return this.request(endpoint, 'PUT', data, headers);
    }

    /**
     * Realiza una petición DELETE.
     * @param {string} endpoint - Endpoint de la API.
     * @param {Object} [headers={}] - Cabeceras opcionales.
     * @returns {Promise<any>} Respuesta.
     */
    delete(endpoint, headers = {}) {
        return this.request(endpoint, 'DELETE', null, headers);
    }
}

export const api = new ApiClient(API_CONFIG.BASE_URL);
