
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const navigate = useNavigate();
  const isLoggedIn = Boolean(localStorage.getItem("token"));

  const links = [
    { name: "HOME", href: "/" },
    { name: "MAKEUP", href: "/products?category=makeup" },
    { name: "SKINCARE", href: "/products?category=skincare" },
    { name: "HAIRCARE", href: "/products?category=haircare" },
    { name: "FRAGRANCE", href: "/products?category=fragrance" },
  ];

  const handleSearch = (e) => {
    e.preventDefault();

    if (searchTerm.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchTerm.trim())}`);
      setSearchOpen(false);
      setSearchTerm("");
    }
  };

  const handleNavigation = (href) => {
    navigate(href);
    setMenuOpen(false);
  };

  return (
    <header className="relative z-50 bg-[#faf8f4]">

      <div className="bg-[#29251f] py-2 text-center text-[10px] tracking-[3px] text-white sm:text-xs">
        DISCOVER THE ART OF BEAUTY
      </div>

      <nav className="flex items-center justify-between border-b border-[#e9e2d8] px-4 py-5 sm:px-8 lg:px-16">

        {/* Mobile Menu */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="text-2xl md:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
        >
          {menuOpen ? "✕" : "☰"}
        </button>

        {/* Logo */}
        <Link to="/" className="text-center">
          <span className="font-serif text-2xl tracking-[3px] sm:text-3xl">
            LUMIÈRE
          </span>
          <span className="block text-[7px] tracking-[2px] sm:text-[9px]">
            BEAUTY & FRAGRANCE HOUSE
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-6 lg:flex">
          {links.map((link) => (
            <Link
              key={link.name}
              to={link.href}
              className="text-[10px] tracking-[2px] transition hover:text-[#a58c70]"
            >
              {link.name}
            </Link>
          ))}
        </div>

        {/* Icons */}
        <div className="flex items-center gap-3 text-xl sm:gap-5">

          <button
            onClick={() => setSearchOpen(!searchOpen)}
            aria-label="Search products"
            title="Search"
          >
            ⌕
          </button>

          <Link to="/wishlist" aria-label="Wishlist" title="Wishlist">
            ♡
          </Link>

          <Link to="/cart" aria-label="Shopping cart" title="Cart">
            ♧
          </Link>

          <Link
            to={isLoggedIn ? "/profile" : "/login"}
            aria-label="My account"
            title="My Account"
          >
            ♙
          </Link>

        </div>
      </nav>

      {/* Search Bar */}
      {searchOpen && (
        <form
          onSubmit={handleSearch}
          className="flex gap-2 border-b border-[#e9e2d8] bg-white p-4 sm:px-10 lg:px-16"
        >
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search beauty products..."
            className="min-w-0 flex-1 border-b border-[#cbb9a4] bg-transparent px-2 py-3 text-sm outline-none"
          />

          <button
            type="submit"
            className="bg-[#29251f] px-5 py-3 text-xs tracking-widest text-white"
          >
            SEARCH
          </button>
        </form>
      )}

      {/* Mobile Navigation */}
      {menuOpen && (
        <div className="absolute left-0 top-full w-full border-b border-[#e9e2d8] bg-[#faf8f4] p-6 shadow-lg md:hidden">
          <div className="flex flex-col gap-6">
            {links.map((link) => (
              <button
                key={link.name}
                onClick={() => handleNavigation(link.href)}
                className="text-left text-xs tracking-[3px] transition hover:text-[#a58c70]"
              >
                {link.name}
              </button>
            ))}

            <button
              onClick={() => handleNavigation("/profile")}
              className="text-left text-xs tracking-[3px]"
            >
              MY ACCOUNT
            </button>
          </div>
        </div>
      )}

    </header>
  );
}

export default Navbar;
