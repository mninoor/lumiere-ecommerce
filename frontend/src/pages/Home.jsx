
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import api from "../services/api";

function Home() {
  const [bestsellers, setBestsellers] = useState([]);
  const [allProducts, setAllProducts] = useState([]);

  const categories = [
    "MAKEUP",
    "SKINCARE",
    "HAIRCARE",
    "FRAGRANCE",
  ];

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await api.get("/products");

        const products = response.data.products || [];

        setAllProducts(products);

        const bestsellerIds = [1, 3, 4, 7];

        const selectedProducts = bestsellerIds
          .map((id) =>
            products.find(
              (product) =>
                Number(product.product_id) === id
            )
          )
          .filter(Boolean);

        setBestsellers(selectedProducts);

      } catch (error) {
        console.error("Unable to load products:", error);
      }
    };

    fetchProducts();
  }, []);

  const formatPrice = (product) => {
    const price = product.sale_price || product.price;
    return `Rs. ${Number(price).toLocaleString("en-PK")}`;
  };

  return (
    <>
      <Navbar />

      {/* Hero Section */}
      <section className="relative flex min-h-[600px] items-center justify-center overflow-hidden bg-[#29231e] sm:min-h-[680px] lg:min-h-[750px]">

        <img
          src="/images/lumiere-hero.png"
          alt="LUMIÈRE luxury beauty collection"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />

        <div className="absolute inset-0 bg-gradient-to-r from-black/65 via-black/30 to-black/10" />
        <div className="absolute inset-0 bg-black/10" />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-6 py-24 text-center sm:px-12 lg:px-20 lg:text-left">

          <div className="max-w-2xl">
            <p className="mb-6 text-[10px] tracking-[5px] text-[#e5c9a5] sm:text-xs">
              THE ART OF LUXURY BEAUTY
            </p>

            <h1 className="font-serif text-5xl leading-[1.15] text-white sm:text-6xl lg:text-7xl">
              Beauty is an
              <br />
              expression of you.
            </h1>

            <p className="mx-auto mt-7 max-w-md text-sm leading-8 text-white/85 lg:mx-0">
              Discover an exclusive world of makeup, skincare,
              haircare and fragrances. A collection curated
              for your individual elegance.
            </p>

            <Link
              to="/products"
              className="mt-10 inline-block border border-[#e5c9a5] bg-[#e5c9a5] px-10 py-4 text-[10px] tracking-[3px] text-[#29231e] transition duration-300 hover:border-white hover:bg-transparent hover:text-white"
            >
              EXPLORE COLLECTION
            </Link>
          </div>

          <div className="mt-16 hidden items-center gap-4 lg:flex">
            <div className="h-px w-12 bg-[#e5c9a5]" />
            <p className="text-[10px] tracking-[4px] text-white/80">
              LUMIÈRE BEAUTY & FRAGRANCE HOUSE
            </p>
          </div>
        </div>

        <div className="absolute bottom-7 right-8 hidden text-[10px] tracking-[4px] text-white/70 sm:block">
          BEAUTY • ELEGANCE • LUXURY
        </div>
      </section>

      {/* Shop by Category */}
      <section className="bg-[#faf8f4] px-5 py-20 sm:px-10 lg:px-16 lg:py-24">

        <div className="mb-12 text-center">
          <p className="mb-3 text-[10px] tracking-[4px] text-[#a18462]">
            EXPLORE OUR WORLD
          </p>

          <h2 className="font-serif text-3xl text-[#302820] sm:text-4xl">
            Shop by Category
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">

          {categories.map((item) => {

            const categoryProduct = allProducts.find(
              (product) =>
                product.category_name?.toLowerCase() ===
                  item.toLowerCase() &&
                product.image_url
            );

            return (
              <Link
                key={item}
                to={`/products?category=${item.toLowerCase()}`}
                className="group relative flex aspect-[3/4] items-end justify-center overflow-hidden border border-[#e8dfd4] bg-gradient-to-br from-[#eee5da] to-[#cbb9a4] p-5 transition duration-500 hover:shadow-xl sm:p-7"
              >

                {categoryProduct?.image_url && (
                  <img
                    src={categoryProduct.image_url}
                    alt={item}
                    className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                )}

                <div className="absolute inset-0 bg-black/10" />

                <div className="relative z-10 w-full border border-white/70 bg-white/30 py-5 text-center backdrop-blur-sm transition duration-300 group-hover:bg-[#302820]/80">
                  <span className="text-[10px] tracking-[3px] text-[#302820] transition group-hover:text-white sm:text-xs">
                    {item}
                  </span>
                </div>

              </Link>
            );
          })}

        </div>
      </section>

      {/* Bestsellers */}
      <section className="bg-[#f0eae2] px-5 py-20 sm:px-10 lg:px-16 lg:py-24">

        <div className="mb-12 text-center">
          <p className="text-[10px] tracking-[4px] text-[#a18462]">
            OUR SELECTION
          </p>

          <h2 className="mt-3 font-serif text-3xl text-[#302820] sm:text-4xl">
            Bestsellers
          </h2>

          <p className="mx-auto mt-4 max-w-md text-xs leading-7 text-[#817568]">
            Discover the beauty essentials loved by our customers.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4 lg:gap-7">

          {bestsellers.map((product) => (
            <Link
              to={`/product/${product.product_id}`}
              key={product.product_id}
              className="group min-w-0"
            >
              <div className="relative flex aspect-[3/4] items-center justify-center overflow-hidden bg-[#e5dbcf]">

                <span className="font-serif text-xl tracking-widest text-[#a18c76]">
                  LUMIÈRE
                </span>

                {product.image_url && (
                  <img
                    src={product.image_url}
                    alt={product.product_name}
                    loading="lazy"
                    onError={(event) => {
                      event.currentTarget.style.display = "none";
                    }}
                    className="absolute inset-0 h-full w-full object-contain p-4 transition duration-700 group-hover:scale-105"
                  />
                )}

                <div className="absolute inset-x-0 bottom-0 translate-y-full bg-[#302820]/90 py-3 text-center transition duration-300 group-hover:translate-y-0">
                  <span className="text-[10px] tracking-[3px] text-white">
                    VIEW PRODUCT
                  </span>
                </div>
              </div>

              <h3 className="mt-4 text-xs leading-6 text-[#302820] transition group-hover:text-[#a18462] sm:text-sm">
                {product.product_name}
              </h3>

              <p className="mt-2 text-sm text-[#a18462]">
                {formatPrice(product)}
              </p>
            </Link>
          ))}

        </div>

        <div className="mt-14 text-center">
          <Link
            to="/products"
            className="inline-block border border-[#302820] px-9 py-4 text-[10px] tracking-[3px] text-[#302820] transition duration-300 hover:bg-[#302820] hover:text-white"
          >
            VIEW ALL PRODUCTS
          </Link>
        </div>
      </section>

      {/* Our Philosophy */}
      <section className="bg-[#faf8f4] px-5 py-24 text-center sm:px-10 lg:py-28">

        <p className="text-[10px] tracking-[4px] text-[#a18462]">
          OUR PHILOSOPHY
        </p>

        <h2 className="mt-5 font-serif text-3xl text-[#302820] sm:text-4xl lg:text-5xl">
          Elegance in Every Detail
        </h2>

        <p className="mx-auto mt-7 max-w-2xl text-sm leading-8 text-[#817568]">
          LUMIÈRE brings together beauty and luxury through a carefully
          selected collection of makeup, skincare, haircare and fragrances.
          We believe beauty is more than appearance — it is an expression
          of individuality, confidence and elegance.
        </p>

        <Link
          to="/products"
          className="mt-9 inline-block border border-[#302820] px-9 py-4 text-[10px] tracking-[3px] text-[#302820] transition duration-300 hover:bg-[#302820] hover:text-white"
        >
          DISCOVER LUMIÈRE
        </Link>
      </section>

      <Footer />
    </>
  );
}

export default Home;
