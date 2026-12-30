
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import api from "../services/api";



function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [failedImages, setFailedImages] = useState([]);

  const [searchParams] = useSearchParams();
  const category = searchParams.get("category");
  const search = searchParams.get("search");

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const response = await api.get("/products");
        setProducts(response.data.products || []);
        setError("");
      } catch (err) {
        console.error("Products loading error:", err);
        setError(
          err.response?.data?.message ||
          "Unable to load products. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const filteredProducts = products.filter((product) => {
    const matchesCategory =
      !category ||
      product.category_name?.trim().toLowerCase() ===
        category.trim().toLowerCase();

    const term = search?.trim().toLowerCase() || "";

    const matchesSearch =
      !term ||
      product.product_name?.toLowerCase().includes(term) ||
      product.brand_name?.toLowerCase().includes(term) ||
      product.category_name?.toLowerCase().includes(term);

    return matchesCategory && matchesSearch;
  });

  const getProductImage = (product) => {
  return product.image_url?.trim() || "";
};

  return (
    <>
      <Navbar />

      <section className="min-h-screen bg-[#faf8f4] px-4 py-14 sm:px-8 sm:py-16 lg:px-16">

        <p className="text-center text-xs tracking-[4px] text-[#9b8062]">
          EXPLORE OUR COLLECTION
        </p>

        <h1 className="mb-4 mt-3 text-center font-serif text-3xl text-[#29251f] sm:text-4xl">
          {search
            ? `Search: ${search}`
            : category
              ? category.charAt(0).toUpperCase() + category.slice(1)
              : "All Products"}
        </h1>

        {!loading && !error && (
          <p className="mb-10 text-center text-xs tracking-wider text-[#8c7966]">
            {filteredProducts.length} PRODUCTS
          </p>
        )}

        {loading && (
          <p className="py-20 text-center text-[#8c7966]">
            Loading products...
          </p>
        )}

        {error && (
          <p className="py-20 text-center text-red-600">
            {error}
          </p>
        )}

        {!loading && !error && filteredProducts.length === 0 && (
          <div className="py-20 text-center">
            <p className="font-serif text-2xl text-[#29251f]">
              No Products Found
            </p>

            <p className="mt-3 text-sm text-gray-500">
              Try another search or explore our collection.
            </p>

            <Link
              to="/products"
              className="mt-6 inline-block border border-[#29251f] px-7 py-3 text-xs tracking-widest hover:bg-[#29251f] hover:text-white"
            >
              VIEW ALL PRODUCTS
            </Link>
          </div>
        )}

        {!loading && !error && filteredProducts.length > 0 && (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-8">

            {filteredProducts.map((product) => {
              const image = getProductImage(product);
              const imageFailed = failedImages.includes(product.product_id);

              return (
                <Link
                  to={`/product/${product.product_id}`}
                  key={product.product_id}
                  className="group min-w-0"
                >
                  <div className="relative flex aspect-[3/4] items-center justify-center overflow-hidden bg-[#eee7dd]">

                    {product.sale_price && (
                      <span className="absolute left-2 top-2 z-10 bg-[#29251f] px-2 py-1 text-[9px] tracking-wider text-white sm:left-3 sm:top-3">
                        SALE
                      </span>
                    )}

                    {image && !imageFailed ? (
                      <img
                        src={image}
                        alt={product.product_name}
                        loading="lazy"
                        onError={() =>
                          setFailedImages((previous) => [
                            ...previous,
                            product.product_id,
                          ])
                        }
                        className="h-full w-full object-contain p-3 transition-transform duration-500 group-hover:scale-105 sm:p-5"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center">
                        <span className="font-serif text-xl tracking-widest text-[#8c7966]">
                          LUMIÈRE
                        </span>
                        <span className="mt-2 text-[9px] tracking-[3px] text-[#a3917c]">
                          BEAUTY & FRAGRANCE
                        </span>
                      </div>
                    )}
                  </div>

                  {/* <p className="mt-4 truncate text-[9px] tracking-[2px] text-[#9b8062] sm:text-[10px]">
                    {product.brand_name}
                  </p> */}

                  <h2 className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#29251f] transition-colors group-hover:text-[#987b5d] sm:text-sm">
                    {product.product_name}
                  </h2>

                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <p className="text-xs text-[#75695d] sm:text-sm">
                      Rs.{" "}
                      {Number(
                        product.sale_price || product.price
                      ).toLocaleString("en-PK")}
                    </p>

                    {product.sale_price && (
                      <p className="text-[10px] text-gray-400 line-through">
                        Rs. {Number(product.price).toLocaleString("en-PK")}
                      </p>
                    )}
                  </div>

                  <p className="mt-3 text-[9px] tracking-[2px] text-[#987b5d] opacity-0 transition-opacity group-hover:opacity-100">
                    VIEW PRODUCT →
                  </p>
                </Link>
              );
            })}

          </div>
        )}
      </section>

      <Footer />
    </>
  );
}

export default Products;
