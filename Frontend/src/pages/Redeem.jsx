
import { useState, useEffect } from "react";
import { NavLink } from "react-router";
import { useSelector } from "react-redux";
import { useNavigate } from 'react-router';
import {
  LibraryBig,
  Swords,
  BookOpen,
  GraduationCap,
  List,
  X,
  Menu,
  Coins,
  ShoppingBag,
  Ticket,
  Shirt,
  Crown,
  Notebook,
  Package,
  ArrowRight,
  Truck,
  Gift,
  ArrowLeft
} from "lucide-react";
import axiosClient from "../utils/axiosClient";

const productStyles = {
  ticket: {
    Icon: Ticket,
    gradient: "from-emerald-900 to-slate-900",
    label: "SPECIAL REWARD",
  },
  premium: {
    Icon: Crown,
    gradient: "from-orange-500 to-rose-600",
    label: "PREMIUM",
  },
  tshirt: {
    Icon: Shirt,
    gradient: "from-slate-800 to-zinc-950",
    label: "MERCHANDISE",
  },
  cap: {
    Icon: ShoppingBag,
    gradient: "from-zinc-700 to-slate-950",
    label: "MERCHANDISE",
  },
  kit: {
    Icon: Gift,
    gradient: "from-red-700 to-orange-950",
    label: "EXCLUSIVE",
  },
  hoodie: {
    Icon: Shirt,
    gradient: "from-neutral-800 to-black",
    label: "MERCHANDISE",
  },
};

export default function Redeem({
  coinBalance = 0,
  activeSection = "Store",
  handleSectionChange = () => {},
  onRedeem,
}) {
  const [mobileSidebar, setMobileSidebar] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isRedeeming, setIsRedeeming] = useState(false);
  const [orders, setOrders] = useState([]);
const [ordersLoading, setOrdersLoading] = useState(true);
const [ordersError, setOrdersError] = useState("");
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();
const currentCoinBalance = user?.coin ?? coinBalance;
console.log("STORE USER:", user);
console.log("STORE COIN:", user?.coin);
console.log("PROP COIN:", coinBalance);
  useEffect(() => {
  const fetchProducts = async () => {
    try {
      const { data } = await axiosClient.get("/store/products");

      const formattedProducts = data.products.map((product) => ({
        id: product.id,
        name: product.productName,
        description: product.description,
        price: product.coinPrice,
        type: product.productType,
        available: product.available,
        ...productStyles[product.productType],
      }));
// console.log("API Response:", data);
// console.log("Formatted Products:", formattedProducts);
      setProducts(formattedProducts);
    } catch (err) {
      console.log("Error fetching products:", err);
      setError("Failed to load products.");
    } finally {
      setLoading(false);
    }
  };

  fetchProducts();
}, []);

useEffect(() => {
  const fetchOrders = async () => {
    try {
      const { data } = await axiosClient.get("/store/my-orders");

      setOrders(data.orders);
    } catch (err) {
      console.log("Error fetching orders:", err);
      setOrdersError("Failed to load your orders.");
    } finally {
      setOrdersLoading(false);
    }
  };

  fetchOrders();
}, []);

  const navigateSection = (section) => {
    handleSectionChange(section);
    setMobileSidebar(false);
  };

  const scrollToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const confirmRedeem = async () => {
  if (!selectedProduct || isRedeeming) return;
  setIsRedeeming(true);

  try {
    const { data } = await axiosClient.post("/store/redeem", {
      productId: selectedProduct.id,
      quantity: 1
    });

    if (data.success) {
      setOrders((prev) => [data.order, ...prev]);
      setSelectedProduct(null);

      // Update available stock
      setProducts((prev) =>
        prev.map((product) =>
          product.id === selectedProduct.id
            ? { ...product, available: data.remainingStock }
            : product
        )
      );

      // Refresh user coin balance
      window.location.reload();
    }
  } catch (err) {
    console.error("Redemption error:", err);
    alert(err.response?.data?.message || "Redemption failed");
  } finally {
    setIsRedeeming(false);
  }
};

  return (
    <div className="min-h-screen bg-base-200/50 text-base-content">

      {/* SIDEBAR */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-[270px]
        bg-base-100 border-r border-base-300 flex flex-col justify-between
        transition-transform duration-300 ${
          mobileSidebar
            ? "translate-x-0"
            : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div>
          {/* LOGO */}
          <div className="h-[90px] px-7 flex items-center justify-between">
            <NavLink to="/" className="text-[27px] font-extrabold tracking-tight">
              Code<span className="text-emerald-600">Peak</span>
            </NavLink>

            <button
              className="lg:hidden btn btn-ghost btn-sm btn-circle"
              onClick={() => setMobileSidebar(false)}
              aria-label="Close sidebar"
            >
              <X size={22} />
            </button>
          </div>

          {/* SIDEBAR LINKS */}
          <nav className="px-4 space-y-2">
            <button
              onClick={() => navigateSection("All Questions")}
              className={`w-full flex items-center gap-4 px-4 py-3 rounded-lg transition ${
                activeSection === "All Questions"
                  ? "bg-base-200 font-semibold"
                  : "hover:bg-base-200"
              }`}
            >
              <LibraryBig size={21} />
              <span>Library</span>
            </button>

            <button
              onClick={() => navigateSection("Quest")}
              className={`w-full flex items-center gap-4 px-4 py-3 rounded-lg hover:bg-base-200 transition ${
                activeSection === "Quest" ? "bg-base-200 font-semibold" : ""
              }`}
            >
              <Swords size={21} />
              <span>Quest</span>
            </button>

            <button
              onClick={() => navigateSection("Explore")}
              className={`w-full flex items-center gap-4 px-4 py-3 rounded-lg hover:bg-base-200 transition ${
                activeSection === "Explore" ? "bg-base-200 font-semibold" : ""
              }`}
            >
              <BookOpen size={21} />
              <span>Explore</span>
            </button>

            <button
              onClick={() => navigateSection("Study Plan")}
              className={`w-full flex items-center gap-4 px-4 py-3 rounded-lg hover:bg-base-200 transition ${
                activeSection === "Study Plan" ? "bg-base-200 font-semibold" : ""
              }`}
            >
              <GraduationCap size={21} />
              <span>Study Plan</span>
            </button>

            <div className="border-t border-base-300 my-4" />

            <button
              onClick={() => navigate('/')}
              className={`w-full flex items-center gap-4 px-4 py-3 rounded-lg hover:bg-base-200 transition ${
                activeSection === "All Questions"
                  ? "bg-base-200 font-semibold"
                  : ""
              }`}
            >
              <List size={21} />
              <span>All Questions</span>
            </button>
          </nav>
        </div>

        {/* SIDEBAR BOTTOM */}
        <div className="px-5 pb-9">
          <div className="border-t border-base-300 pt-5">
            <p className="text-sm text-base-content/60 text-center leading-6">
              Keep practicing and reach your goals!
            </p>
          </div>
        </div>
      </aside>

      {/* MOBILE OVERLAY */}
      {mobileSidebar && (
        <div
          onClick={() => setMobileSidebar(false)}
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
        />
      )}

      {/* MAIN CONTENT */}
      
      <main className="min-h-screen lg:-mt-[100vh] lg:ml-[270px]">

        {/* TOP BAR */}
        <header className="sticky top-0 z-30 h-[70px] bg-base-100/90 backdrop-blur-md border-b border-base-300 flex items-center justify-between px-4 sm:px-7">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileSidebar(true)}
              className="btn btn-ghost btn-sm btn-square lg:hidden"
              aria-label="Open sidebar"
            >
              <Menu size={23} />
            </button>
<button
                onClick={() =>  {
        navigate('/');
    }}
                className="btn btn-ghost btn-sm"
            >
                <ArrowLeft size={17} />
                Back 
            </button>
            <span className="font-semibold text-lg hidden sm:block">
              CodePeak Store
            </span>
          </div>

          <div className="flex items-center gap-2 bg-amber-500/10 text-amber-600 border border-amber-500/20 px-4 py-2 rounded-full">
            <Coins size={19} />
            <span className="font-bold tabular-nums">
              {currentCoinBalance.toLocaleString("en-IN")}
            </span>
            <span className="text-sm hidden sm:inline">Coins</span>
          </div>
        </header>

        <div className="p-4 sm:p-6 lg:p-8 max-w-[1600px] mx-auto">

          {/* HERO */}
          <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-neutral-950 via-slate-900 to-slate-800 text-white px-6 py-12 sm:px-12 sm:py-16 text-center shadow-xl">
            <div className="absolute -top-24 -right-20 w-72 h-72 bg-emerald-500/10 blur-3xl rounded-full" />
            <div className="absolute -bottom-28 -left-20 w-72 h-72 bg-amber-500/10 blur-3xl rounded-full" />

            <div className="relative z-10 max-w-3xl mx-auto">
              <div className="mx-auto mb-5 w-20 h-20 rounded-2xl bg-white/10 border border-white/10 flex items-center justify-center">
                <ShoppingBag size={42} className="text-amber-400" />
              </div>

              <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">
                CodePeak <span className="text-amber-400">Store</span>
              </h1>

              <p className="mt-4 text-slate-300 text-sm sm:text-lg leading-relaxed">
                Redeem exclusive rewards and merchandise using your
                hard-earned CodePeak Coins.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3 mt-9">
                <button
                  onClick={() => scrollToSection("products")}
                  className="btn bg-white text-slate-900 border-none hover:bg-amber-400 hover:text-black rounded-full px-7"
                >
                  <Gift size={18} />
                  Redeem
                </button>

                <button
                  onClick={() => scrollToSection("earn-coins")}
                  className="btn btn-outline border-white/40 text-white hover:bg-white hover:text-slate-900 rounded-full px-6"
                >
                  <Coins size={18} />
                  Earn Coins
                </button>

                <button
                  onClick={() => scrollToSection("orders")}
                  className="btn btn-outline border-white/40 text-white hover:bg-white hover:text-slate-900 rounded-full px-6"
                >
                  <Truck size={18} />
                  View Orders
                </button>
              </div>
            </div>
          </section>

          {/* PRODUCTS */}
          <section id="products" className="scroll-mt-24 pt-12">
            <div className="flex flex-wrap items-end justify-between gap-3 mb-7">
              <div>
                <p className="text-amber-600 font-semibold text-sm tracking-widest uppercase">
                  Rewards collection
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold mt-1">
                  Redeem Your Coins
                </h2>
                <p className="text-base-content/60 text-sm mt-2">
                  Choose your reward and spend your earned coins.
                </p>
              </div>

              <div className="text-sm text-base-content/60">
                {products.length} Products
              </div>
            </div>

            {loading && (
  <p className="text-center py-10">Loading products...</p>
)}

{error && (
  <p className="text-center py-10 text-error">{error}</p>
)}

{!loading && !error && (
  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 lg:gap-7">
    {products.map((product) => {
                const Icon = product.Icon;

                return (
                  <article
                    key={product.id}
                    className="group bg-base-100 rounded-2xl border border-base-300 overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
                  >
                    {/* PRODUCT VISUAL */}
                    <div
                      className={`relative h-52 sm:h-56 bg-gradient-to-br ${product.gradient} flex flex-col items-center justify-center overflow-hidden`}
                    >
                      <span className="absolute top-4 left-4 text-[10px] tracking-widest font-bold text-white/60 border border-white/20 rounded-full px-3 py-1">
                        {product.label}
                      </span>

                      <div className="absolute w-44 h-44 rounded-full bg-white/5 blur-2xl group-hover:scale-125 transition-transform duration-500" />

                      <div className="relative w-24 h-24 rounded-3xl bg-white/10 border border-white/20 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                        <Icon size={48} strokeWidth={1.4} className="text-white" />
                      </div>

                      <h3 className="relative text-white text-xl font-semibold mt-5 text-center px-3">
                        {product.name}
                      </h3>
                    </div>

                    {/* PRODUCT DETAILS */}
                    <div className="p-5">
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="font-semibold text-base truncate">
                            {product.name}
                          </h3>
                          <p className="text-xs text-base-content/60 mt-1">
                            {product.description}
                          </p>
                        </div>

                        <div className="shrink-0 flex items-center gap-1.5 bg-amber-500/15 text-amber-700 dark:text-amber-400 px-3 py-2 rounded-lg font-bold">
                          <span>{product.price.toLocaleString("en-IN")}</span>
                          <Coins size={17} />
                        </div>
                      </div>

                      <button
                        onClick={() => setSelectedProduct(product)}
                        disabled={product.available < 1 || product.type === "premium" || currentCoinBalance < product.price}
                        className="mt-5 w-full btn bg-amber-500 hover:bg-amber-600 text-white border-none disabled:bg-base-300 disabled:text-base-content/40 disabled:cursor-not-allowed"
                      >
                        {product.type === "premium" ? "Premium Unavailable" : product.available < 1 ? "Out of Stock" : currentCoinBalance >= product.price ? "Redeem Now" : "Not Enough Coins"}
                        <ArrowRight size={17} />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
)}
          </section>

          {/* EARN COINS */}
          
{/* EARN COINS */}
<section
  id="earn-coins"
  className="scroll-mt-24 mt-14 bg-base-100 border border-base-300 rounded-2xl p-6 sm:p-8"
>
  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 mb-8">
    <div className="w-14 h-14 rounded-2xl bg-amber-500/15 text-amber-600 flex items-center justify-center shrink-0">
      <Coins size={30} />
    </div>

    <div className="flex-1">
      <h2 className="text-xl sm:text-2xl font-bold">
        How to Earn Coins?
      </h2>
      <p className="text-sm text-base-content/60 mt-1">
        Earn coins by maintaining your streak and solving DSA problems.
        The more consistent you are, the more you earn!
      </p>
    </div>

    <button
      onClick={() => navigate('/')}
      className="btn btn-outline border-amber-500 text-amber-600 hover:bg-amber-500 hover:text-white"
    >
      Start Practicing
      <ArrowRight size={17} />
    </button>
  </div>

  {/* DAILY CHECK-IN */}
  <div className="mb-8">
    <div className="flex items-center gap-2 mb-4">
      <span className="text-xl">🔥</span>
      <h3 className="font-bold text-lg">Daily Check-in Rewards</h3>
    </div>

    <p className="text-sm text-base-content/60 mb-4">
      Log in every day to earn coins. Maintain consecutive daily check-ins
      to unlock milestone bonuses.
    </p>

    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {[
        { title: "Daily Login", reward: "+1", detail: "Every day", icon: "☀️" },
        { title: "15-Day Streak", reward: "+2", detail: "Bonus coins", icon: "🔥" },
        { title: "30-Day Streak", reward: "+3", detail: "Bonus coins", icon: "🏆" },
        { title: "365-Day Streak", reward: "+10", detail: "Bonus coins", icon: "👑" },
      ].map((item) => (
        <div
          key={item.title}
          className="bg-base-200/70 border border-base-300 rounded-xl p-5"
        >
          <div className="text-2xl mb-3">{item.icon}</div>
          <h4 className="font-semibold">{item.title}</h4>
          <p className="text-xs text-base-content/50 mt-1">{item.detail}</p>
          <div className="flex items-center gap-1.5 mt-4 text-amber-600 font-extrabold text-xl">
            <Coins size={19} />
            {item.reward}
          </div>
        </div>
      ))}
    </div>
  </div>

  <div className="divider" />

  {/* PROBLEM SOLVING */}
  <div className="mt-7">
    <div className="flex items-center gap-2 mb-4">
      <BookOpen size={21} className="text-emerald-600" />
      <h3 className="font-bold text-lg">Problem Solving Rewards</h3>
    </div>

    <p className="text-sm text-base-content/60 mb-4">
      Solve a problem successfully for the first time and earn coins
      based on its difficulty.
    </p>

    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {[
        {
          title: "Easy",
          reward: "+1",
          color: "text-green-600",
          bg: "bg-green-500/10",
        },
        {
          title: "Medium",
          reward: "+2",
          color: "text-yellow-600",
          bg: "bg-yellow-500/10",
        },
        {
          title: "Hard",
          reward: "+3",
          color: "text-red-500",
          bg: "bg-red-500/10",
        },
      ].map((item) => (
        <div
          key={item.title}
          className={`rounded-xl border border-base-300 p-5 ${item.bg}`}
        >
          <h4 className={`font-bold ${item.color}`}>{item.title}</h4>
          <div className="flex items-center gap-1.5 mt-3 text-amber-600 font-extrabold text-2xl">
            <Coins size={21} />
            {item.reward}
          </div>
          <p className="text-xs text-base-content/60 mt-2">
            First accepted submission
          </p>
        </div>
      ))}
    </div>
  </div>

  {/* IMPORTANT RULES */}
  <div className="mt-8 bg-base-200/70 rounded-xl p-5">
    <h3 className="font-bold mb-3">Important Rules</h3>
    <ul className="space-y-2 text-sm text-base-content/70">
      <li>✓ Daily check-in rewards are available only once per day.</li>
      <li>✓ Missing a day resets your consecutive streak to day 1.</li>
      <li>✓ Streak milestone bonuses are awarded on reaching the milestone.</li>
      <li>✓ Problem-solving coins are awarded only after all test cases pass.</li>
      <li>✓ Each problem can earn you coins only once.</li>
      <li>✗ Wrong answers and failed submissions do not earn coins.</li>
    </ul>
  </div>
</section>


          {/* ORDERS */}
          {/* ORDERS */}
<section
  id="orders"
  className="scroll-mt-24 mt-8 mb-10 bg-base-100 border border-base-300 rounded-2xl p-6 sm:p-8"
>
  <div className="flex items-center gap-3 mb-5">
    <Package size={24} className="text-amber-600" />
    <h2 className="text-xl font-bold">Your Orders</h2>
  </div>

  {ordersLoading && (
    <p className="text-center py-9">Loading your orders...</p>
  )}

  {ordersError && (
    <p className="text-center py-9 text-error">{ordersError}</p>
  )}

  {!ordersLoading && !ordersError && orders.length === 0 && (
    <div className="text-center py-9">
      <div className="w-16 h-16 mx-auto rounded-full bg-base-200 flex items-center justify-center">
        <ShoppingBag size={28} className="text-base-content/50" />
      </div>

      <h3 className="font-semibold mt-4">No orders yet</h3>
      <p className="text-sm text-base-content/60 mt-2">
        Redeem a product to see your order details and delivery status.
      </p>
    </div>
  )}

  {!ordersLoading && !ordersError && orders.length > 0 && (
    <div className="space-y-4">
      {orders.map((order) => (
        <div
          key={order._id}
          className="border border-base-300 rounded-xl p-4 sm:p-5"
        >
          <div className="flex flex-wrap justify-between gap-3">
            <div>
              <h3 className="font-bold">{order.productName}</h3>
              <p className="text-sm text-base-content/60 mt-1">
                Quantity: {order.quantity}
              </p>
            </div>

            <span className="badge badge-warning capitalize">
              {order.status}
            </span>
          </div>

          <div className="flex flex-wrap justify-between gap-3 mt-4 text-sm">
            <p className="text-base-content/60">
              Ordered: {new Date(order.orderedAt).toLocaleDateString("en-IN")}
            </p>

            <p className="font-semibold text-amber-600 flex items-center gap-1">
              {order.coinsUsed.toLocaleString("en-IN")}
              <Coins size={15} />
            </p>
          </div>

          {order.receivedAt && (
            <p className="text-sm text-success mt-2">
              Received on: {new Date(order.receivedAt).toLocaleDateString("en-IN")}
            </p>
          )}
        </div>
      ))}
    </div>
  )}
</section>
        </div>
      </main>

      {/* REDEEM CONFIRMATION MODAL */}
      {selectedProduct && (
        <div className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-base-100 w-full max-w-md rounded-2xl p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold">Confirm Redemption</h3>
              <button
                onClick={() => setSelectedProduct(null)}
                className="btn btn-ghost btn-sm btn-circle"
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <p className="text-base-content/60 text-sm mt-4">
              Do you want to redeem this product?
            </p>

            <div className="flex items-center justify-between gap-3 bg-base-200 rounded-xl p-4 mt-4">
              <span className="font-semibold">{selectedProduct.name}</span>
              <span className="flex items-center gap-1 text-amber-600 font-bold shrink-0">
                {selectedProduct.price.toLocaleString("en-IN")}
                <Coins size={17} />
              </span>
            </div>

            <p className="text-xs text-base-content/60 mt-3">
              Your coins will be deducted after the redemption is successfully processed.
            </p>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setSelectedProduct(null)}
                className="btn btn-ghost flex-1"
              >
                Cancel
              </button>

              <button
                onClick={confirmRedeem}
                disabled={isRedeeming}
                className="btn bg-amber-500 hover:bg-amber-600 text-white border-none flex-1"
              >
                {isRedeeming ? (
    <>
      <span className="loading loading-spinner loading-sm"></span>
      Processing...
    </>
  ) : (
    "Confirm"
  )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
