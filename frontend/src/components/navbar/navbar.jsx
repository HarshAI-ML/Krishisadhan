import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import "./navbar.css";
import { Link, useNavigate } from "react-router-dom";

const Navbar = () => {
    const { t } = useTranslation("common");
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        // Check if user is logged in on component mount
        const token = localStorage.getItem('access_token');
        setIsLoggedIn(!!token);
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        setIsLoggedIn(false);
        navigate('/');
        window.location.reload(); // Refresh to update navbar state
    };

    return (
        <nav className="navbar">
            <div className="logo">
                <img src="/locales/images/kisanlogo.webp" alt="Krishi Sadhan Logo" />
            </div>
            <ul className="nav-links">
                <li>
                    <Link to="/about">{t("navbar.about")}</Link>
                </li>
                <li>
                    <Link to="/hire">{t("navbar.hire")}</Link>
                </li>
                <li>
                    <Link to="/rent">{t("navbar.rent")}</Link>
                </li>
                <li>
                    <Link to="/partnerships">{t("navbar.partnerships")}</Link>
                </li>
                <li>
                    <Link to="/fpo">{t("navbar.fpo")}</Link>
                </li>
                <li>
                    <Link to="/newsroom">{t("navbar.newsroom")}</Link>
                </li>
                <li>
                    <Link to="/contact">{t("navbar.contact")}</Link>
                </li>
                {isLoggedIn && (
                    <li>
                        <Link className="cta-btn" to="/dashboard">Dashboard</Link>
                    </li>
                )}
                {!isLoggedIn ? (
                    <>
                        <li>
                            <Link className="cta-btn" to="/signup">{t("navbar.signup")}</Link>
                        </li>
                        <li>
                            <Link className="outline-btn" to="/login">{t("navbar.login")}</Link>
                        </li>
                    </>
                ) : (
                    <li>
                        <button className="outline-btn" onClick={handleLogout}>
                            Logout
                        </button>
                    </li>
                )}
            </ul>
            <div className="nav-actions">
                <div id="google_translate_navbar"></div>
            </div>
        </nav>
    );
};

export default Navbar;
