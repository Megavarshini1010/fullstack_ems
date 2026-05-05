import {
  Box,
  Typography,
  TextField,
  Button,
  Checkbox,
  FormControlLabel,
  IconButton,
  InputAdornment,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";
import { keyframes } from "@mui/material/styles";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import AuthLayout from "../layout/AuthLayout";
import AuthService from "../api/services/authService";

const slideInUp = keyframes`
  from { opacity: 0; transform: translateY(20px); }
  to   { opacity: 1; transform: translateY(0); }
`;

const textFieldSx = {
  "& label": { color: "#7C2D12", fontSize: "12px" },
  "& label.Mui-focused": { color: "#F97316" },
  "& .MuiOutlinedInput-root": {
    background: "rgba(255,255,255,0.9)",
    borderRadius: "10px",
    fontSize: "12px",        
    height: "40px",          
    "& fieldset": { borderColor: "#FED7AA", borderWidth: "1.5px" },
    "&:hover fieldset": { borderColor: "#F97316" },
    "&.Mui-focused fieldset": {
      borderColor: "#F97316",
      boxShadow: "0 0 10px rgba(249,115,22,0.15)",
    },
  },
  "& .MuiInputLabel-root": {
    fontSize: "12px",
    top: "-4px",             
  },
  "& .MuiInputLabel-shrink": {
    top: "0px",              
  },
  "& input[type='password']::-ms-reveal": { display: "none" },
  "& input[type='password']::-ms-clear": { display: "none" },
  "& input::-webkit-credentials-auto-fill-button": { display: "none" },
  "& input[type='password']::-webkit-textfield-decoration-container": { display: "none" },

};

// Google SVG icon
const GoogleIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24">
    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
  </svg>
);

// GitHub SVG icon
const GitHubIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/>
  </svg>
);

const Login = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [openForgot, setOpenForgot] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.username || !form.password) {
      toast.error("Please fill all fields");
      return;
    }
    try {
      setLoading(true);
      await AuthService.login(form);
      toast.success("Login successful");
      navigate("/dashboard");
    } catch (err) {
      toast.error(err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <AuthLayout>
      <Box
        sx={{
          padding: "28px 32px",
          background: "rgba(255,255,255,0.85)",
          backdropFilter: "blur(19px)",
          WebkitBackdropFilter: "blur(19px)",
          borderRadius: "16px",
          border: "1px solid rgba(235,231,231,0.4)",
          boxShadow: "0 12px 40px rgba(124,45,18,0.1)",
          animation: `${slideInUp} 0.6s ease-out`,
          width: "100%",
        }}
      >

        {/* HEADER */}
        <Box sx={{ textAlign: "center", mb: 3 }}>
          <Typography variant="h5" fontWeight="800" sx={{ color: "#7C2D12" }}>
            Welcome Back
          </Typography>
          <Typography variant="body2" color="text.secondary" mt={0.5}>
            Sign in to your admin account
          </Typography>
        </Box>

        {/* FORM */}
        <Box
          component="form"
          onSubmit={handleSubmit}
          sx={{ display: "flex", flexDirection: "column", gap: 2 }}
        >

          {/* USERNAME */}
          <TextField
            fullWidth
            label="Username"
            name="username"
            value={form.username}
            onChange={handleChange}
            variant="outlined"
            autoComplete="username"
            sx={textFieldSx}
          />

          {/* PASSWORD */}
          <TextField
            fullWidth
            label="Password"
            name="password"
            type={showPassword ? "text" : "password"}
            value={form.password}
            onChange={handleChange}
            variant="outlined"
            autoComplete="current-password"
            sx={textFieldSx}
            slotProps={{
              input: {
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword(!showPassword)}
                      edge="end"
                      sx={{ color: "#F97316" }}
                    >
                      {showPassword ? <VisibilityOff fontSize="small"/> : <Visibility fontSize="small"/>}
                    </IconButton>
                  </InputAdornment>
                ),
              }, 
            }}
          />
<Box
  sx={{
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    mt: 0, 
  }}
>
  {/* LEFT - REMEMBER ME */}
  <FormControlLabel
    sx={{ m: 0 }} 
    control={
      <Checkbox
        size="small"
        sx={{
          color: "#FED7AA",
          p: 0.5, 
          "&.Mui-checked": { color: "#F97316" },
        }}
      />
    }
    label={
      <Typography
        variant="body2"
        color="text.secondary"
        fontSize="12px"
      >
        Remember me
      </Typography>
    }
  />

  {/* RIGHT - FORGOT PASSWORD */}
  <Typography
    variant="body2"
    onClick={() => setOpenForgot(true)}
    sx={{
      color: "#F97316",
      cursor: "pointer",
      fontSize: "12px",
      "&:hover": { textDecoration: "underline" },
    }}
  >
    Forgot password?
  </Typography>
</Box>


          {/* LOGIN BUTTON */}
          <Button
            type="submit"
            disabled={loading}
            sx={{
              width: "100%",
              padding: "8px",           
              background: "linear-gradient(135deg, #F97316, #EA580C)",
              color: "white",
              borderRadius: "10px",
              fontWeight: 700,
              letterSpacing: "1.5px",
              fontSize: "13px",
              boxShadow: "0 4px 15px rgba(249,115,22,0.35)",
              transition: "all 0.3s ease",
              "&:hover": {
                background: "linear-gradient(135deg, #FB923C, #F97316)",
                transform: "translateY(-2px)",
                boxShadow: "0 6px 20px rgba(249,115,22,0.45)",
              },
              "&.Mui-disabled": {
                background: "#FDBA74",
                color: "white",
              },
            }}
          >
            {loading ? "Logging in..." : "LOGIN"}
          </Button>

        
     
          {/* DIVIDER */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Box sx={{ flex: 1, height: "1px", background: "#FED7AA" }} />
            <Typography variant="body2" sx={{ color: "#9CA3AF", fontSize: "11px" }}>
              OR continue with
            </Typography>
            <Box sx={{ flex: 1, height: "1px", background: "#FED7AA" }} />
          </Box>

          <Box sx={{ display: "flex", gap: 1.5 }}>
            <Button
              type="button"
              variant="outlined"
              fullWidth
              startIcon={<GoogleIcon />}
              sx={{
                color: "#da8921",
                borderColor: "#e5e7eb",
                borderRadius: "10px",
                textTransform: "none",
                fontSize: "12px",
                padding: "7px",
                "&:hover": {
                  borderColor: "#4285F4",
                  color: "#4285F4",
                  background: "#f0f4ff",
                },
              }}
            >
              Google
            </Button>
            <Button
              type="button"
              variant="outlined"
              fullWidth
              startIcon={<GitHubIcon />}
              sx={{
                color: "#af7a1e",
                borderColor: "#e5e7eb",
                borderRadius: "10px",
                textTransform: "none",
                fontSize: "12px",
                padding: "7px",
                "&:hover": {
                  borderColor: "#333",
                  color: "#312a23",
                  background: "#f6f8fa",
                },
              }}
            >
              GitHub
            </Button>
          </Box>

          {/* SIGN UP */}
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ textAlign: "center", fontSize: "12px" }}
          >
            Don't have an account?{" "}
            <Box
              component="span"
              sx={{
                color: "#F97316",
                fontWeight: "bold",
                cursor: "pointer",
                "&:hover": { textDecoration: "underline" },
              }}
            >
              Sign up
            </Box>
          </Typography>

        </Box>
      </Box>

      {/* FORGOT PASSWORD DIALOG */}
      <Dialog
        open={openForgot}
        onClose={() => setOpenForgot(false)}
        PaperProps={{
          sx: { borderRadius: "16px", border: "1px solid #FED7AA", p: 1 },
        }}
      >
        <DialogTitle sx={{ color: "#7C2D12", fontWeight: "bold" }}>
          Reset Password
        </DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Registered Email"
            margin="dense"
            type="email"
            sx={textFieldSx}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setOpenForgot(false)} sx={{ color: "#7C2D12" }}>
            Cancel
          </Button>
          <Button
            variant="contained"
            sx={{
              background: "#F97316",
              borderRadius: "8px",
              "&:hover": { background: "#EA580C" },
            }}
          >
            Send Reset Link
          </Button>
        </DialogActions>
      </Dialog>

    </AuthLayout>
  );
};

export default Login;