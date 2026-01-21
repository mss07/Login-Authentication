import axios from "axios";

const API_URL = "http://localhost:5000";

export const authenticateLogin = async (data: {
    email: string;
    password: string;
}) => {
    try {
        const response = await axios.post(`${API_URL}/users`, data);
        console.log("Response from backend:", response.data);
        return response.data;
    } catch (error) {
        console.error("Error logging in:", error);
        throw error;
    }
}   