
import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import api from "../services/api";
import ProductReviews from "../components/ProductReviews";

function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [galleryImages, setGalleryImages] = useState([]);
  const [selectedImage, setSelectedImage] = useState("");
  const [relatedProducts, setRelatedProducts] = useState([]);

  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [wishlisting, setWishlisting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setProduct(null);
        setGalleryImages([]);
        setSelectedImage("");
        setRelatedProducts([]);
        setQuantity(1);
        setError("");

        const [productRes, imageRes, productsRes] =
          await Promise.all([
            api.get(`/products/${id}`),
            api.get(`/product-images/${id}`),
            api.get("/products"),
          ]);

        const currentProduct = productRes.data.product;

        if (!currentProduct) {
          throw new Error("Product not found");
        }

        setProduct(currentProduct);

        // DATABASE PRODUCT IMAGES
        const databaseImages = (imageRes.data.images || [])
          .filter((image) => image.image_url)
          .map((image) => ({
            image_id: image.image_id,
            image_url: image.image_url,
            is_primary: image.is_primary,
          }));

        if (
          databaseImages.length === 0 &&
          currentProduct.image_url
        ) {
          databaseImages.push({
            image_id: "main",
            image_url: currentProduct.image_url,
            is_primary: 1,
          });
        }

        setGalleryImages(databaseImages);
        setSelectedImage(databaseImages[0]?.image_url || "");

        // DIFFERENT RELATED PRODUCTS
        const allProducts = productsRes.data.products || [];

        const availableProducts = allProducts.filter(
          (item) =>
            Number(item.product_id) !==
            Number(currentProduct.product_id)
        );

        const sameCategory = availableProducts.filter(
          (item) =>
            Number(item.category_id) ===
            Number(currentProduct.category_id)
        );

        const otherCategory = availableProducts.filter(
          (item) =>
            Number(item.category_id) !==
            Number(currentProduct.category_id)
        );

        // Rotate recommendations to avoid showing
        // the same first products on every product page.
        const rotateProducts = (items, offset) => {
          if (items.length === 0) return [];

          const start = offset % items.length;

          return [
            ...items.slice(start),
            ...items.slice(0, start),
          ];
        };

        const offset = Number(currentProduct.product_id) - 1;

        const rotatedSameCategory = rotateProducts(
          sameCategory,
          offset
        );

        const rotatedOtherCategory = rotateProducts(
          otherCategory,
          offset
        );

        const recommendations = [
          ...rotatedSameCategory,
          ...rotatedOtherCategory,
        ].slice(0, 4);

        setRelatedProducts(recommendations);

      } catch (err) {
        console.error("Product details error:", err);

        setError(
          err.response?.data?.message ||
          "Product could not be found."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  // HANDLE BROKEN IMAGES
  const handleImageError = (imageUrl) => {
    setGalleryImages((previous) => {
      const updated = previous.filter(
        (image) => image.image_url !== imageUrl
      );

      if (selectedImage === imageUrl) {
        setSelectedImage(updated[0]?.image_url || "");
      }

      return updated;
    });
  };

  // ADD TO CART
  const handleAddToCart = async () => {
    if (!localStorage.getItem("token")) {
      alert("Please login first.");
      navigate("/login");
      return;
    }

    try {
      setAdding(true);

      const response = await api.post("/cart", {
        product_id: product.product_id,
        quantity: Number(quantity),
      });

      alert(response.data.message || "Product added to cart!");

    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Unable to add product to cart."
      );
    } finally {
      setAdding(false);
    }
  };

  // ADD TO WISHLIST
  const handleAddToWishlist = async () => {
    if (!localStorage.getItem("token")) {
      alert("Please login first.");
      navigate("/login");
      return;
    }

    try {
      setWishlisting(true);

      const response = await api.post("/wishlist", {
        product_id: product.product_id,
      });

      alert(response.data.message || "Product added to wishlist!");

    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Unable to add to wishlist."
      );
    } finally {
      setWishlisting(false);
    }
  };

  const decreaseQuantity = () => {
    setQuantity((previous) => Math.max(1, previous - 1));
  };

  const increaseQuantity = () => {
    setQuantity((previous) =>
      Math.min(Number(product.stock), previous + 1)
    );
  };

  const currentPrice = Number(
    product?.sale_price || product?.price || 0
  );

  const originalPrice = Number(product?.price || 0);

  return (
    <>
      <Navbar />

      <section className="min-h-screen bg-[#faf8f4] px-4 py-12 sm:px-8 sm:py-16 lg:px-16">

        {loading ? (
          <p className="py-24 text-center text-[#8c7966]">
            Loading product...
          </p>
        ) : error ? (
          <div className="py-24 text-center">
            <p className="text-red-600">{error}</p>

            <Link
              to="/products"
              className="mt-6 inline-block border border-[#29251f] px-7 py-3 text-xs tracking-widest"
            >
              BACK TO PRODUCTS
            </Link>
          </div>
        ) : product ? (
          <>

            {/* PRODUCT DETAILS */}
           <div className="mx-auto grid w-full min-w-0 max-w-6xl grid-cols-1 items-start gap-10 md:grid-cols-2 lg:gap-16">

              {/* PRODUCT GALLERY */}
              <div className="w-full min-w-0">

                <div className="relative flex aspect-square items-center justify-center overflow-hidden bg-[#eee7dd]">

                  {product.sale_price && (
                    <span className="absolute left-4 top-4 z-10 bg-[#29251f] px-3 py-2 text-[10px] tracking-widest text-white">
                      SPECIAL PRICE
                    </span>
                  )}

                  {selectedImage ? (
                    <img
                      key={selectedImage}
                      src={selectedImage}
                      alt={product.product_name}
                      onError={() => handleImageError(selectedImage)}
                      className="h-full w-full object-contain p-5 sm:p-8"
                    />
                  ) : (
                    <div className="text-center">
                      <p className="font-serif text-3xl tracking-widest text-[#8c7966]">
                        LUMIÈRE
                      </p>
                      <p className="mt-2 text-[9px] tracking-[3px] text-[#a3917c]">
                        BEAUTY & FRAGRANCE
                      </p>
                    </div>
                  )}
                </div>

                {/* THUMBNAILS */}
                {galleryImages.length > 0 && (
                  <div className="mt-4 flex gap-3 overflow-x-auto pb-3">
                    {galleryImages.map((image, index) => (
                      <button
                        key={image.image_id}
                        type="button"
                        onClick={() =>
                          setSelectedImage(image.image_url)
                        }
                        className={`h-20 w-20 flex-shrink-0 overflow-hidden border-2 bg-[#eee7dd] transition sm:h-24 sm:w-24 ${
                          selectedImage === image.image_url
                            ? "border-[#9b8062]"
                            : "border-transparent hover:border-[#c5b39e]"
                        }`}
                      >
                        <img
                          src={image.image_url}
                          alt={`${product.product_name} view ${index + 1}`}
                          onError={() =>
                            handleImageError(image.image_url)
                          }
                          className="h-full w-full object-contain p-2"
                        />
                      </button>
                    ))}
                  </div>
                )}

                {galleryImages.length > 0 && (
                  <p className="mt-2 text-center text-[10px] tracking-widest text-[#9b8062]">
                    {galleryImages.length} PRODUCT IMAGES
                  </p>
                )}
              </div>

              {/* PRODUCT INFORMATION */}
             <div className="flex w-full min-w-0 flex-col justify-center">

                <p className="text-xs tracking-[4px] text-[#9b8062]">
                  {product.brand_name}
                </p>

                <h1 className="mt-4 font-serif text-3xl leading-tight text-[#29251f] sm:text-4xl lg:text-5xl">
                  {product.product_name}
                </h1>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <p className="text-xl text-[#75695d]">
                    Rs. {currentPrice.toLocaleString("en-PK")}
                  </p>

                  {product.sale_price && (
                    <>
                      <p className="text-sm text-gray-400 line-through">
                        Rs. {originalPrice.toLocaleString("en-PK")}
                      </p>

                      <span className="text-xs text-[#987b5d]">
                        Special Offer
                      </span>
                    </>
                  )}
                </div>

                <div className="my-7 h-px bg-[#e5ddd2]" />

                <p className="break-words [overflow-wrap:anywhere] text-sm leading-8 text-[#75695d]">
                  {product.description ||
                    "Discover this beautiful addition to our curated collection."}
                </p>

                <div className="mt-7 space-y-3 text-sm text-[#75695d]">
                  <p>
                    <span className="font-medium text-[#29251f]">
                      Category:
                    </span>{" "}
                    {product.category_name}
                  </p>

                  <p>
                    <span className="font-medium text-[#29251f]">
                      Brand:
                    </span>{" "}
                    {product.brand_name}
                  </p>

                  <p>
                    <span className="font-medium text-[#29251f]">
                      Availability:
                    </span>{" "}
                    {product.stock > 0 ? (
                      <span className="text-green-700">
                        In Stock
                      </span>
                    ) : (
                      <span className="text-red-600">
                        Out of Stock
                      </span>
                    )}
                  </p>
                </div>

                {/* QUANTITY */}
                <div className="mt-8">
                  <label className="mb-3 block text-sm text-[#29251f]">
                    Quantity
                  </label>

                  <div className="flex w-fit items-center border border-[#ded5ca]">
                    <button
                      type="button"
                      onClick={decreaseQuantity}
                      disabled={quantity <= 1}
                      className="px-5 py-3 text-lg disabled:opacity-40"
                    >
                      −
                    </button>

                    <span className="min-w-12 text-center text-sm">
                      {quantity}
                    </span>

                    <button
                      type="button"
                      onClick={increaseQuantity}
                      disabled={quantity >= Number(product.stock)}
                      className="px-5 py-3 text-lg disabled:opacity-40"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* ADD TO CART */}
                <button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={
                    adding ||
                    product.stock <= 0 ||
                    quantity > product.stock
                  }
                  className="mt-7 w-full bg-[#29251f] py-4 text-xs tracking-[3px] text-white transition hover:bg-[#8b7967] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {adding
                    ? "ADDING..."
                    : product.stock <= 0
                      ? "OUT OF STOCK"
                      : "ADD TO CART"}
                </button>

                {/* WISHLIST */}
                <button
                  type="button"
                  onClick={handleAddToWishlist}
                  disabled={wishlisting}
                  className="mt-3 w-full border border-[#29251f] py-4 text-xs tracking-[3px] transition hover:bg-[#29251f] hover:text-white disabled:opacity-50"
                >
                  {wishlisting
                    ? "ADDING..."
                    : "♡ ADD TO WISHLIST"}
                </button>

                <p className="mt-6 text-center text-[10px] tracking-[2px] text-[#9b8062]">
                  DISCOVER THE ART OF BEAUTY
                </p>
              </div>
            </div>

            {/* YOU MAY ALSO LIKE */}
            {relatedProducts.length > 0 && (
              <section className="mx-auto mt-24 max-w-6xl border-t border-[#e5ddd2] pt-14">

                <div className="mb-10 text-center">
                  <p className="mb-3 text-[10px] tracking-[4px] text-[#987b5d]">
                    CURATED FOR YOU
                  </p>

                  <h2 className="font-serif text-3xl text-[#29251f] sm:text-4xl">
                    You May Also Like
                  </h2>

                  <p className="mt-3 text-sm text-[#8c7966]">
                    Discover more pieces from our collection.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 md:grid-cols-4 md:gap-7">

                  {relatedProducts.map((item) => (
                    <Link
                      to={`/product/${item.product_id}`}
                      key={item.product_id}
                      className="group min-w-0"
                    >
                      <div className="flex aspect-[4/5] items-center justify-center overflow-hidden bg-[#eee7dd]">

                        {item.image_url ? (
                          <img
                            src={item.image_url}
                            alt={item.product_name}
                            loading="lazy"
                            className="h-full w-full object-contain p-3 transition duration-500 group-hover:scale-105 sm:p-5"
                          />
                        ) : (
                          <span className="font-serif text-xl tracking-widest text-[#9b8062]">
                            LUMIÈRE
                          </span>
                        )}
                      </div>

                      <p className="mt-4 truncate text-[9px] tracking-[2px] text-[#987b5d] sm:text-[10px]">
                        {item.brand_name}
                      </p>

                      <h3 className="mt-2 line-clamp-2 text-sm text-[#29251f] transition group-hover:text-[#987b5d] sm:text-base">
                        {item.product_name}
                      </h3>

                      <p className="mt-2 text-xs text-[#75695d] sm:text-sm">
                        Rs.{" "}
                        {Number(
                          item.sale_price || item.price
                        ).toLocaleString("en-PK")}
                      </p>

                      <p className="mt-3 inline-block border-b border-[#9b8062] pb-1 text-[9px] tracking-[2px] text-[#987b5d] transition group-hover:border-[#29251f] group-hover:text-[#29251f]">
                        VIEW PRODUCT
                      </p>
                    </Link>
                  ))}

                </div>
              </section>
            )}

            {/* DISCOVER MORE */}
            <section className="mx-auto mt-24 max-w-6xl overflow-hidden bg-[#eae2d7] px-6 py-14 text-center sm:px-12 sm:py-20">

              <p className="text-[10px] tracking-[5px] text-[#987b5d]">
                THE WORLD OF LUMIÈRE
              </p>

              <h2 className="mx-auto mt-5 max-w-2xl font-serif text-3xl leading-tight text-[#29251f] sm:text-4xl lg:text-5xl">
                Beauty Begins With Discovery
              </h2>

              <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-[#75695d]">
                Explore our carefully selected collection of
                beauty, skincare, haircare and fragrances.
                Find something beautiful that feels like you.
              </p>

              <Link
                to="/products"
                className="mt-8 inline-block bg-[#29251f] px-9 py-4 text-[10px] tracking-[3px] text-white transition hover:bg-[#8b7967]"
              >
                EXPLORE THE COLLECTION
              </Link>
            </section>

            {/* CUSTOMER REVIEWS - LAST SECTION */}
            <section className="mx-auto mt-24 max-w-6xl border-t border-[#e5ddd2] pt-14">
              <ProductReviews productId={product.product_id} />
            </section>

          </>
        ) : null}

      </section>

      <Footer />
    </>
  );
}

export default ProductDetails;
