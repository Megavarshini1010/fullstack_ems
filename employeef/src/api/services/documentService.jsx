// documentService.js
import axiosInstance from "../axiosInstance"; // use shared instance → correct baseURL + withCredentials

const BASE_URL = "/api/documents";

// ── DocUploadForm → addDocument({ employeeId, documentType, file }) ───────────
// Backend: POST /api/documents  @RequestParam employeeId, documentType  @RequestPart file
export const addDocument = async ({ employeeId, documentType, file }) => {
  const formData = new FormData();
  formData.append("employeeId",   employeeId);
  formData.append("documentType", documentType);
  if (file) formData.append("file", file);

  const { data } = await axiosInstance.post(BASE_URL, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data; // ApiResponse<DocumentResponse>
};

// ── EmployeeDetails → getDocuments(employeeId) ────────────────────────────────
export const getDocuments = async (employeeId) => {
  const { data } = await axiosInstance.get(`${BASE_URL}/employee/${employeeId}`);
  return Array.isArray(data.data) ? data.data : []; // guard null → []
};

// ── EmployeeDetails → downloadDocument(employeeId, documentType) ──────────────
// Backend: GET /api/documents/employee/{employeeId}/download?documentType=PAN_CARD
export const downloadDocument = async (employeeId, documentType) => {
  const response = await axiosInstance.get(
    `${BASE_URL}/employee/${employeeId}/download`,
    {
      params: { documentType },
      responseType: "blob",
    }
  );

  const contentDisposition = response.headers["content-disposition"];
  const filename = contentDisposition
    ? contentDisposition.split('filename="')[1]?.replace('"', "") ?? documentType
    : documentType;

  const url = URL.createObjectURL(new Blob([response.data]));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
};

// ── Remaining endpoints ───────────────────────────────────────────────────────

export const getDocumentByType = async (employeeId, documentType) => {
  const { data } = await axiosInstance.get(
    `${BASE_URL}/employee/${employeeId}/${documentType}`
  );
  return data.data;
};

export const updateDocument = async (employeeId, documentType, file) => {
  const formData = new FormData();
  if (file) formData.append("file", file);

  const { data } = await axiosInstance.put(
    `${BASE_URL}/${employeeId}/${documentType}`,
    formData,
    { headers: { "Content-Type": "multipart/form-data" } }
  );
  return data.data;
};

export const softDeleteDocument = async (employeeId, documentType) => {
  const { data } = await axiosInstance.delete(
    `${BASE_URL}/${employeeId}/${documentType}`
  );
  return data;
};

export const hardDeleteDocument = async (employeeId, documentType) => {
  const { data } = await axiosInstance.delete(
    `${BASE_URL}/${employeeId}/${documentType}/permanent`
  );
  return data;
};