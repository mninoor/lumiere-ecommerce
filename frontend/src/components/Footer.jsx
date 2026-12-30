
function Footer() {
  return (
    <footer className="bg-[#29251f] px-6 py-12 text-[#faf8f4] sm:px-10 lg:px-16">

      <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">

        {/* Brand */}
        <div>
          <h2 className="font-serif text-3xl tracking-[5px]">
            LUMIÈRE
          </h2>
          <p className="mt-2 text-[9px] tracking-[3px]">
            BEAUTY & FRAGRANCE HOUSE
          </p>
          <p className="mt-5 max-w-xs text-sm leading-7 text-[#c9bcae]">
            Discover the world of beauty, elegance and luxury
            with our exclusive collection.
          </p>
        </div>

        {/* Explore */}
        <div>
          <h3 className="mb-5 text-xs tracking-[3px]">EXPLORE</h3>
          <ul className="space-y-3 text-sm text-[#c9bcae]">
            <li><a href="/">Home</a></li>
            <li><a href="/products">All Products</a></li>
            <li><a href="/products?category=makeup">Makeup</a></li>
            <li><a href="/products?category=skincare">Skincare</a></li>
          </ul>
        </div>

        {/* Customer Care */}
        <div>
          <h3 className="mb-5 text-xs tracking-[3px]">CUSTOMER CARE</h3>
          <ul className="space-y-3 text-sm text-[#c9bcae]">
            <li><a href="/contact">Contact Us</a></li>
            <li><a href="/shipping">Shipping Information</a></li>
            <li><a href="/returns">Returns Policy</a></li>
            <li><a href="/faq">FAQs</a></li>
          </ul>
        </div>

        {/* Newsletter */}
        <div>
          <h3 className="mb-5 text-xs tracking-[3px]">STAY CONNECTED</h3>
          <p className="mb-4 text-sm leading-6 text-[#c9bcae]">
            Discover beauty updates and exclusive collections.
          </p>

          <form onSubmit={(e) => e.preventDefault()} className="flex border-b border-[#9b8062]">
            <input
              type="email"
              placeholder="Your email address"
              className="w-full bg-transparent py-3 text-sm outline-none placeholder:text-[#c9bcae]"
            />
            <button type="submit" className="text-sm tracking-widest">
              JOIN
            </button>
          </form>
        </div>

      </div>

      <div className="mt-12 border-t border-[#51483e] pt-6 text-center">
        <p className="text-xs text-[#c9bcae]">
          © 2026 LUMIÈRE. All Rights Reserved.
        </p>
      </div>

    </footer>
  );
}

export default Footer;
