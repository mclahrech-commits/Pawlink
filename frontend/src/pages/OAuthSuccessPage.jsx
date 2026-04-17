import { useEffect } from "react";
import { useUser } from "../components/UserContext";
import { useNavigate } from "react-router-dom";

const OAuthSuccessPage = () => {
  const { updateUser } = useUser();
  const navigate = useNavigate();

  const normalizeRole = (role) => {
    if (!role) return "user";
    const value = String(role).toLowerCase();
    if (value === "vet" || value === "veterinarian") return "veterinarian";
    if (value === "petshop" || value === "pet_shop") return "petshop";
    if (value === "admin") return "admin";
    return "user";
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");

    if (token) {
      localStorage.setItem("token", token);

      // Fetch user data from backend
      fetch("http://localhost:3000/api/auth/me", {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.success) {
            localStorage.setItem("user", JSON.stringify(data.user));
            updateUser(data.user);

            const destination =
              {
                veterinarian: `/vet/${data.user.id}`,
                petshop: "/petshop/profile",
                admin: "/admin",
              }[normalizeRole(data.user.role)] || "/profile";

            navigate(destination);
          } else {
            console.error("Failed to fetch user:", data.message);
            navigate("/login");
          }
        })
        .catch((err) => {
          console.error("OAuth fetch error:", err);
          navigate("/login");
        });
    } else {
      navigate("/login");
    }
  }, [updateUser, navigate]);

  return (
    <div
      style={{ display: "flex", justifyContent: "center", marginTop: "100px" }}
    >
      <p>Logging you in, please wait...</p>
    </div>
  );
};

export default OAuthSuccessPage;
