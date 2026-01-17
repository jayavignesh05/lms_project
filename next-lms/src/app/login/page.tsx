"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
// import loginImage from "./assets/loginimage.jpg"; // Temporarily commented
// import caddCentreLogo from "./assets/caddcentre.png"; // Temporarily commented
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// Interface for Gender
interface Gender {
    id: number;
    gender_name: string;
}

export default function LoginPage() {
    const [activeTab, setActiveTab] = useState<"login" | "register">("login");

    // Login State
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    // Register State
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [contactId, setContactId] = useState("");
    const [genderId, setGenderId] = useState("");
    const [dateOfBirth, setDateOfBirth] = useState("");

    const [genders, setGenders] = useState<Gender[]>([]);

    const router = useRouter();

    // Reset Form
    const handleTabChange = (tab: "login" | "register") => {
        setActiveTab(tab);
        setFirstName("");
        setLastName("");
        setEmail("");
        setPassword("");
        setContactId("");
        setGenderId("");
        setDateOfBirth("");
    };

    // Check Token
    useEffect(() => {
        const token = localStorage.getItem("token");
        if (token) {
            router.push("/dashboard");
        }
    }, [router]);

    // Fetch Genders (Register only)
    useEffect(() => {
        if (activeTab === "register") {
            axios.get("/api/location/genders")
                .then((res) => setGenders(res.data))
                .catch((err) => console.error("Failed to fetch genders", err));
        }
    }, [activeTab]);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await axios.post("/api/auth/login", {
                email_id: email,
                password,
            });
            localStorage.setItem("token", res.data.token);
            localStorage.setItem("userName", `${res.data.user.first_name} ${res.data.user.last_name}`);
            toast.success("Welcome Back!");
            router.push("/dashboard");
        } catch (err: any) {
            toast.error(err.response?.data?.message || "Login Failed");
        }
    };

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await axios.post("/api/auth/register", {
                first_name: firstName,
                last_name: lastName,
                email_id: email,
                contact_no: contactId,
                gender_id: genderId,
                date_of_birth: dateOfBirth,
                password,
            });
            toast.success("Registration Successful! Please Login.");
            handleTabChange("login");
        } catch (err: any) {
            toast.error(err.response?.data?.message || "Registration Failed");
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-900 bg-cover bg-center relative font-sans"
            style={{ backgroundImage: "url('/loginimage.jpg')" }}>

            {/* Overlay */}
            <div className="absolute inset-0 bg-black/40 backdrop-blur-[1px]"></div>

            <ToastContainer position="top-right" theme="light" />

            {/* Main Card */}
            <div className="relative z-10 flex w-[900px] max-w-[95%] h-[550px] rounded-2xl border border-white/30 shadow-2xl overflow-hidden bg-white/10 backdrop-blur-xl transform-gpu transition-all max-md:flex-col max-md:h-auto max-md:w-[90%]">

                {/* Sidebar */}
                <div className="w-[35%] bg-black/30 border-r border-white/10 flex flex-col items-center justify-center p-10 max-md:w-full max-md:flex-row max-md:justify-between max-md:p-5 max-md:border-r-0 max-md:border-b max-md:border-white/20">
                    <div className="mb-12 max-md:mb-0">
                        <img src="/LMS.png" alt="Logo" className="max-h-[150px] w-auto drop-shadow-md filter" />
                    </div>
                    <div className="flex flex-col gap-5 w-full max-md:flex-row max-md:w-auto">
                        <button
                            onClick={() => handleTabChange("login")}
                            className={`w-full py-3 px-4 rounded-lg border border-white/40 text-white font-medium transition-all duration-300 hover:bg-white/10 ${activeTab === "login"
                                ? "bg-white text-red-600 border-white font-bold shadow-lg shadow-black/20"
                                : "bg-transparent"
                                }`}
                        >
                            LOGIN
                        </button>
                        <button
                            onClick={() => handleTabChange("register")}
                            className={`w-full py-3 px-4 rounded-lg border border-white/40 text-white font-medium transition-all duration-300 hover:bg-white/10 ${activeTab === "register"
                                ? "bg-white text-red-600 border-white font-bold shadow-lg shadow-black/20"
                                : "bg-transparent"
                                }`}
                        >
                            REGISTER
                        </button>
                    </div>
                </div>

                {/* Form Section */}
                <div className="w-[65%] p-10 flex flex-col justify-center relative max-md:w-full max-md:p-8">
                    {activeTab === "login" ? (
                        <form onSubmit={handleLogin} className="space-y-6">
                            <div>
                                <label className="block text-white/90 text-sm font-medium mb-2">Email / Mobile No</label>
                                <input
                                    type="text"
                                    placeholder="Enter Email"
                                    className="w-full p-3 rounded-lg border border-white/30 bg-white/90 text-gray-800 focus:bg-white focus:ring-4 focus:ring-white/20 outline-none transition-all"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-white/90 text-sm font-medium mb-2">Password</label>
                                <input
                                    type="password"
                                    placeholder="Enter Password"
                                    className="w-full p-3 rounded-lg border border-white/30 bg-white/90 text-gray-800 focus:bg-white focus:ring-4 focus:ring-white/20 outline-none transition-all"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                            </div>
                            <button
                                type="submit"
                                className="w-full py-3 mt-4 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg transition-all duration-300 transform hover:scale-[1.02]"
                            >
                                Sign In
                            </button>
                        </form>
                    ) : (
                        <form onSubmit={handleRegister} className="h-full flex flex-col">
                            <div className="flex-1 overflow-y-auto pr-2 space-y-4 custom-scrollbar">

                                <div className="flex gap-4">
                                    <div className="flex-1">
                                        <label className="block text-white/90 text-sm font-medium mb-2">First Name</label>
                                        <input
                                            type="text"
                                            placeholder="First Name"
                                            className="w-full p-3 rounded-lg border border-white/30 bg-white/90 text-gray-800 focus:bg-white outline-none"
                                            value={firstName}
                                            onChange={(e) => setFirstName(e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className="flex-1">
                                        <label className="block text-white/90 text-sm font-medium mb-2">Last Name</label>
                                        <input
                                            type="text"
                                            placeholder="Last Name"
                                            className="w-full p-3 rounded-lg border border-white/30 bg-white/90 text-gray-800 focus:bg-white outline-none"
                                            value={lastName}
                                            onChange={(e) => setLastName(e.target.value)}
                                            required
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-white/90 text-sm font-medium mb-2">Email</label>
                                    <input
                                        type="email"
                                        placeholder="Enter Email"
                                        className="w-full p-3 rounded-lg border border-white/30 bg-white/90 text-gray-800 focus:bg-white outline-none"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-white/90 text-sm font-medium mb-2">Contact Number</label>
                                    <input
                                        type="tel"
                                        placeholder="Contact Number"
                                        className="w-full p-3 rounded-lg border border-white/30 bg-white/90 text-gray-800 focus:bg-white outline-none"
                                        value={contactId}
                                        onChange={(e) => setContactId(e.target.value)}
                                        required
                                    />
                                </div>

                                <div className="flex gap-4">
                                    <div className="flex-1">
                                        <label className="block text-white/90 text-sm font-medium mb-2">Gender</label>
                                        <select
                                            className="w-full p-3 rounded-lg border border-white/30 bg-white/90 text-gray-800 focus:bg-white outline-none"
                                            value={genderId}
                                            onChange={(e) => setGenderId(e.target.value)}
                                            required
                                        >
                                            <option value="">Select</option>
                                            {genders.map((g) => (
                                                <option key={g.id} value={g.id}>{g.gender_name}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="flex-1">
                                        <label className="block text-white/90 text-sm font-medium mb-2">Date of Birth</label>
                                        <input
                                            type="date"
                                            className="w-full p-3 rounded-lg border border-white/30 bg-white/90 text-gray-800 focus:bg-white outline-none"
                                            value={dateOfBirth}
                                            onChange={(e) => setDateOfBirth(e.target.value)}
                                            required
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-white/90 text-sm font-medium mb-2">Password</label>
                                    <input
                                        type="password"
                                        placeholder="Create Password"
                                        className="w-full p-3 rounded-lg border border-white/30 bg-white/90 text-gray-800 focus:bg-white outline-none"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                className="w-full py-3 mt-4 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg transition-all transform hover:scale-[1.02]"
                            >
                                Register
                            </button>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
}
