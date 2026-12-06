export const roleHome = { candidate: "/candidate", employer: "/employer", admin: "/admin" };
export const getId = (item) => item?._id || item?.id;
export const listFrom = (payload, key) => Array.isArray(payload) ? payload : (payload?.[key] || payload?.items || payload?.results || []);
export const money = (value) => value ? value : "Not specified";
export const dateText = (value) => value ? new Date(value).toLocaleDateString() : "No deadline";
