import { createContext, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
} from "firebase/auth";

import auth from "../firebase.config";
import { toast } from "react-toastify";
import { clearCart, setCartItems } from "../features/cart/cartSlice";
import { clearWishlist, setWishlistItems } from "../features/wish/wishlistSlice";
import { loadStateForUser, setPersistedUser } from "../store";
import { userDataApi } from "../services/userDataApi";
import { authApi, parseLoginResponse } from "../services/authApi";

export const AuthContext = createContext({
  user: {},
  setUser: () => {},
  role: null,
  token: null,
  setBackendSession: () => {},
  signInWithGoogle: () => {},
});

const normalizeRole = (role) => {
  if (typeof role !== "string") return "customer";

  const normalizedRole = role.trim().toLowerCase().replace(/[\s-]+/g, "_");

  if (
    normalizedRole === "superadmin" ||
    normalizedRole === "super_admin" ||
    normalizedRole === "supper_admin"
  ) {
    return "super_admin";
  }

  if (normalizedRole === "admin" || normalizedRole === "sub_admin") {
    return "admin";
  }

  return "customer";
};

const decodeJwtRole = (token) => {
  try {
    const payload = token?.split(".")[1];
    if (!payload) return null;
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    const decoded = JSON.parse(atob(padded));
    return decoded.role ?? decoded.userRole ?? decoded.user?.role ?? null;
  } catch {
    return null;
  }
};

const decodeJwtPayload = (token) => {
  try {
    const payload = token?.split(".")[1];
    if (!payload) return null;
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    return JSON.parse(atob(padded));
  } catch {
    return null;
  }
};

const AuthProvider = ({ children }) => {
  const [backendSession, setBackendSessionState] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("ecobazar_backend_session"));
    } catch {
      return null;
    }
  });
  const [user, setUser] = useState(backendSession?.user ?? null);
  const [role, setRole] = useState(
    normalizeRole(backendSession?.role ?? backendSession?.user?.role),
  );
  const [token, setToken] = useState(backendSession?.token ?? null);
  const dispatch = useDispatch();
  const cartItems = useSelector((state) => state.cart.items);
  const wishlistItems = useSelector((state) => state.wishlist.items);
  const [cartSyncReady, setCartSyncReady] = useState(false);
  const [wishlistSyncReady, setWishlistSyncReady] = useState(false);
  const [syncRetryNonce, setSyncRetryNonce] = useState(0);
  const lastSyncedCartRef = useRef("");
  const lastSyncedWishlistRef = useRef("");
  const loadedTokenRef = useRef("");
  const rateLimitUntilRef = useRef(0);

  useEffect(() => {
    let isActive = true;
    let roleRequestId = 0;

    const restoreUserState = (currentUser) => {
      if (currentUser) {
        setPersistedUser(currentUser.uid);
        const persistedState = loadStateForUser(currentUser.uid);
        dispatch(setCartItems(persistedState?.cart?.items ?? []));
        dispatch(setWishlistItems(persistedState?.wishlist?.items ?? []));
      } else {
        setPersistedUser(null);
        dispatch(clearCart());
        dispatch(clearWishlist());
      }
    };

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      const savedSession = localStorage.getItem("ecobazar_backend_session");

      if (savedSession) {
        try {
          const session = JSON.parse(savedSession);
          setUser(session.user ?? null);
          setRole(normalizeRole(session.role ?? session.user?.role));
          setToken(session.token ?? null);
          try {
            if (loadedTokenRef.current !== session.token) {
              const response = await userDataApi.getProfile(session.token);
              const profile =
                response?.data?.data ?? response?.data ?? response;
              setUser((previousUser) => ({
                ...(session.user ?? previousUser ?? {}),
                ...profile,
              }));
            }
          } catch (error) {
            console.error("Unable to load database profile:", error);
          }
          return;
        } catch {
          localStorage.removeItem("ecobazar_backend_session");
        }
      }

      setUser(currentUser);
      setToken(null);
      setCartSyncReady(false);
      setWishlistSyncReady(false);
      lastSyncedCartRef.current = "";
      lastSyncedWishlistRef.current = "";
      restoreUserState(currentUser);

      if (!currentUser) {
        ++roleRequestId;
        setRole(null);
        return;
      }

      const requestId = ++roleRequestId;
      setRole(null);

      try {
        const tokenResult = await currentUser.getIdTokenResult();
        if (isActive && requestId === roleRequestId) {
          setRole(normalizeRole(tokenResult.claims.role));
        }
      } catch (error) {
        console.error("Unable to read user role:", error);
        if (isActive && requestId === roleRequestId) {
          setRole("customer");
        }
      }
    });

    return () => {
      isActive = false;
      unsubscribe();
    };
  }, [dispatch]);

  useEffect(() => {
    let active = true;
    let retryTimeout;

    if (!token) {
      loadedTokenRef.current = "";
      return;
    }

    loadedTokenRef.current = token;

    Promise.allSettled([
      userDataApi.getCart(token),
      userDataApi.getWishlist(token),
    ]).then(([cartResult, wishlistResult]) => {
      if (!active) return;

      if (cartResult.status === "fulfilled") {
        const dbCartItems = userDataApi.normalizeItems(cartResult.value);
        lastSyncedCartRef.current =
          userDataApi.buildCartSignature(dbCartItems);
        dispatch(setCartItems(dbCartItems));
        setCartSyncReady(true);
      } else {
        console.error("Unable to load database cart:", cartResult.reason);
        setCartSyncReady(false);
        loadedTokenRef.current = "";
      }

      if (wishlistResult.status === "fulfilled") {
        const dbWishlistItems = userDataApi.normalizeItems(
          wishlistResult.value,
        );
        lastSyncedWishlistRef.current =
          userDataApi.buildWishlistSignature(dbWishlistItems);
        dispatch(setWishlistItems(dbWishlistItems));
        setWishlistSyncReady(true);
      } else {
        console.error(
          "Unable to load database wishlist:",
          wishlistResult.reason,
        );
        setWishlistSyncReady(false);
        loadedTokenRef.current = "";
      }

      if (
        cartResult.status === "rejected" ||
        wishlistResult.status === "rejected"
      ) {
        const waitMs =
          cartResult.reason?.status === 429 ||
          wishlistResult.reason?.status === 429
            ? 15_000
            : 2_000;
        retryTimeout = window.setTimeout(() => {
          if (active) {
            setSyncRetryNonce((current) => current + 1);
          }
        }, waitMs);
      }
    });

    return () => {
      active = false;
      if (retryTimeout) window.clearTimeout(retryTimeout);
    };
  }, [dispatch, syncRetryNonce, token]);

  useEffect(() => {
    if (!token || !cartSyncReady) return;

    const nextSignature = userDataApi.buildCartSignature(cartItems);
    if (nextSignature === lastSyncedCartRef.current) return;

    const waitMs = Math.max(800, rateLimitUntilRef.current - Date.now());
    const timeout = window.setTimeout(() => {
      if (Date.now() < rateLimitUntilRef.current) return;
      userDataApi
        .saveCart(cartItems, token)
        .then(() => {
          lastSyncedCartRef.current = nextSignature;
        })
        .catch((error) => {
          console.error("Unable to save database cart:", error);
          if (error?.status === 429) {
            rateLimitUntilRef.current = Date.now() + 15_000;
            toast.warn("Server rate limit reached. Please wait a moment.", {
              toastId: "rate-limit-warning",
            });
          } else {
            toast.error("Unable to sync cart with server", {
              toastId: "cart-sync-error",
            });
          }
        });
    }, waitMs);

    return () => window.clearTimeout(timeout);
  }, [cartItems, cartSyncReady, token]);

  useEffect(() => {
    if (!token || !wishlistSyncReady) return;

    const nextSignature = userDataApi.buildWishlistSignature(wishlistItems);
    if (nextSignature === lastSyncedWishlistRef.current) return;

    const waitMs = Math.max(800, rateLimitUntilRef.current - Date.now());
    const timeout = window.setTimeout(() => {
      if (Date.now() < rateLimitUntilRef.current) return;
      userDataApi
        .saveWishlist(wishlistItems, token)
        .then(() => {
          lastSyncedWishlistRef.current = nextSignature;
        })
        .catch((error) => {
          console.error("Unable to save database wishlist:", error);
          if (error?.status === 429) {
            rateLimitUntilRef.current = Date.now() + 15_000;
            toast.warn("Server rate limit reached. Please wait a moment.", {
              toastId: "rate-limit-warning",
            });
          } else {
            toast.error("Unable to sync wishlist with server", {
              toastId: "wishlist-sync-error",
            });
          }
        });
    }, waitMs);

    return () => window.clearTimeout(timeout);
  }, [wishlistItems, wishlistSyncReady, token]);

  const signUp = (email, password, confirmpassword) => {
    return createUserWithEmailAndPassword(auth, email, password, confirmpassword);
  };

  const signIn = async (email, password) => {
    let parsed;

    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      const idToken = await result.user.getIdToken();
      const response = await authApi.googleLogin({ idToken });
      parsed = parseLoginResponse(response, result.user.email ?? email);
    } catch (error) {
      if (error?.code !== "auth/invalid-credential") throw error;

      const response = await authApi.login({ email, password });
      parsed = parseLoginResponse(response, email);
    }

    if (!parsed.token) {
      throw new Error("Backend login response is missing an access token");
    }

    setBackendSession({
      token: parsed.token,
      user: parsed.user,
      role: parsed.role,
    });

    return parsed;
  };

  const signInWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    const result = await signInWithPopup(auth, provider);
    const idToken = await result.user.getIdToken();
    const response = await authApi.googleLogin({ idToken });
    const parsed = parseLoginResponse(response, result.user.email);

    if (!parsed.token) {
      throw new Error("Google login response is missing an access token");
    }

    setBackendSession({
      token: parsed.token,
      user: parsed.user,
      role: parsed.role,
    });

    return parsed;
  };


  const fetchBackendProfile = async (accessToken) => {
  try {
    const response = await userDataApi.getProfile(accessToken);

    const profile = response?.data?.data ?? response?.data ?? response;

    setUser((previousUser) => ({
      ...previousUser,
      ...profile,
    }));
  } catch (error) {
    console.error("Unable to load database profile:", error);
  }
};
 const setBackendSession = (session) => {
  const roleFromToken = decodeJwtRole(session.token);
  const tokenPayload = decodeJwtPayload(session.token);

  const userId =
    session.user?.id ??
    session.user?._id ??
    tokenPayload?.id ??
    tokenPayload?.userId ??
    tokenPayload?.sub ??
    "";

  const normalizedSession = {
    token: session.token,
    user: {
      ...(session.user ?? {}),
      id: userId,
    },
    role: normalizeRole(
      session.role ?? session.user?.role ?? roleFromToken,
    ),
  };

  localStorage.setItem(
    "ecobazar_backend_session",
    JSON.stringify(normalizedSession),
  );

  setBackendSessionState(normalizedSession);
  setUser(normalizedSession.user);
  setRole(normalizedSession.role);
  setToken(normalizedSession.token);
  setCartSyncReady(false);
  setWishlistSyncReady(false);
  lastSyncedCartRef.current = "";
  lastSyncedWishlistRef.current = "";
  loadedTokenRef.current = "";

  fetchBackendProfile(normalizedSession.token);
};

  const logOut = async () => {
    try {
      localStorage.removeItem("ecobazar_backend_session");
      setBackendSessionState(null);
      setUser(null);
      setRole(null);
      setToken(null);
      setCartSyncReady(false);
      setWishlistSyncReady(false);
      lastSyncedCartRef.current = "";
      lastSyncedWishlistRef.current = "";
      loadedTokenRef.current = "";
      dispatch(clearCart());
      dispatch(clearWishlist());
      await signOut(auth);
      toast.success("Logout Successful ✅");
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        role,
        token,
        signUp,
        signIn,
        logOut,
        setBackendSession,
        signInWithGoogle,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;
