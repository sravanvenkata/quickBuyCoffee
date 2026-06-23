import { useEffect, useState } from "react";
import api from "../../services/api";

const categoryLabels = {
    "Roasted Beans": "Roasted Beans",
    "Instant Coffee": "Instant Coffee",
    "Cold Brew": "Cold Brew",
    Espresso: "Espresso",
    "Drip Brew": "Drip Brew",
    "French Press": "French Press",
    "Pour Over": "Pour Over",
    "Moka Pot": "Moka Pot",
};

function Home() {
    const [products, setProducts] = useState([]);
    const [cartItems, setCartItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [cartLoading, setCartLoading] = useState(false);
    const [selectedProductId, setSelectedProductId] = useState(null);
    const [error, setError] = useState("");
    const [cartError, setCartError] = useState("");

    const loadCart = async () => {
        try {
            const res = await api.get("/cart");
            setCartItems(res.data?.cartItems || []);
        } catch (err) {
            setCartError(err.response?.data?.message || "Could not load cart.");
        }
    };

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const res = await api.get("/products");
                setProducts(res.data);
                await loadCart();
            } catch (err) {
                setError(err.response?.data?.message || "Could not load products.");
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, []);

    const getCartQuantity = (productId) => {
        const item = cartItems.find((entry) => entry.product?._id === productId);
        return item?.quantity ?? 0;
    };

    const handleCardClick = (productId) => {
        setSelectedProductId((currentId) => (currentId === productId ? null : productId));
    };

    const handleAddToCart = async (productId) => {
        setCartLoading(true);
        setCartError("");

        try {
            await api.post("/cart/add", { productId, quantity: 1 });
            await loadCart();
        } catch (err) {
            setCartError(err.response?.data?.message || "Could not add item to cart.");
        } finally {
            setCartLoading(false);
        }
    };

    const handleRemoveFromCart = async (productId) => {
        setCartLoading(true);
        setCartError("");

        try {
            await api.post("/cart/remove", { productId, quantity: 1 });
            await loadCart();
        } catch (err) {
            setCartError(err.response?.data?.message || "Could not remove item from cart.");
        } finally {
            setCartLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-100 px-4 py-6 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-6xl space-y-6">
                <div className="rounded-3xl bg-slate-900 px-6 py-8 text-white shadow-lg shadow-slate-300/40">
                    <p className="text-sm uppercase tracking-[0.3em] text-slate-300">Coffee Feed</p>
                    <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">Explore all products</h1>
                    <p className="mt-2 max-w-2xl text-sm text-slate-300">
                        Browse the full collection of coffees available on the site, from roasted beans to instant blends and brew-specific options.
                    </p>
                </div>

                {loading && (
                    <div className="rounded-3xl bg-white p-6 text-sm text-slate-600 shadow-sm ring-1 ring-slate-200">
                        Loading products...
                    </div>
                )}

                {error && (
                    <div className="rounded-3xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
                        {error}
                    </div>
                )}

                {cartError && (
                    <div className="rounded-3xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-700">
                        {cartError}
                    </div>
                )}

                {!loading && !error && products.length === 0 && (
                    <div className="rounded-3xl bg-white p-6 text-sm text-slate-600 shadow-sm ring-1 ring-slate-200">
                        No products found yet.
                    </div>
                )}

                {!loading && !error && products.length > 0 && (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {products.map((product) => (
                            <article
                                key={product._id}
                                onClick={() => handleCardClick(product._id)}
                                className={`overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-slate-200 transition duration-200 hover:-translate-y-0.5 hover:shadow-lg cursor-pointer ${
                                    selectedProductId === product._id ? "scale-[1.03] ring-2 ring-slate-900 shadow-xl" : ""
                                }`}
                            >
                                <div className="relative">
                                    <img
                                        src={product.image || "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=80"}
                                        alt={product.name}
                                        className={`w-full object-cover transition-all duration-200 ${
                                            selectedProductId === product._id ? "h-72" : "h-56"
                                        }`}
                                    />
                                    <div className="absolute left-4 top-4 flex gap-2">
                                        <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-slate-900 backdrop-blur">
                                            {categoryLabels[product.category] || product.category || "Coffee"}
                                        </span>
                                        {Number(product.countInStock ?? 0) <= 0 && (
                                            <span className="rounded-full bg-red-600 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white">
                                                Sold Out
                                            </span>
                                        )}
                                    </div>
                                </div>

                <div className="space-y-3 p-5">
                                    <div>
                                        <h2 className="text-lg font-semibold text-slate-900">{product.name}</h2>
                                        <p className="text-sm text-slate-600">{product.brand || "QuikBUY Coffee"}</p>
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <p className="text-xl font-semibold text-slate-900">₹{Number(product.price ?? 0).toLocaleString()}</p>
                                        <p className="text-sm font-medium text-slate-500">Stock: {product.countInStock ?? 0}</p>
                                    </div>

                                    <p className="text-sm leading-6 text-slate-600">
                                        {product.description || "Fresh coffee product available on the site."}
                                    </p>

                                        {selectedProductId === product._id && (
                                            <div className="mt-4 space-y-3 rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-200" onClick={(event) => event.stopPropagation()}>
                                                <div className="flex items-center justify-between">
                                                    <p className="text-sm font-medium text-slate-700">In cart</p>
                                                    <p className="text-lg font-semibold text-slate-900">{getCartQuantity(product._id)}</p>
                                                </div>

                                                <div className="flex items-center gap-3">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleAddToCart(product._id)}
                                                        disabled={cartLoading || Number(product.countInStock ?? 0) <= 0}
                                                        className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-900 text-lg font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
                                                    >
                                                        +
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() => handleRemoveFromCart(product._id)}
                                                        disabled={cartLoading || getCartQuantity(product._id) === 0}
                                                        className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-lg font-semibold text-slate-900 ring-1 ring-slate-300 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
                                                    >
                                                        -
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() => handleAddToCart(product._id)}
                                                        disabled={cartLoading || Number(product.countInStock ?? 0) <= 0}
                                                        className="ml-auto rounded-full bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
                                                    >
                                                        Add to cart
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default Home;