import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { useSearchParams, useLocation } from "react-router-dom";
import {
  Eye,
  ExternalLink,
  Plus,
  Search,
  RotateCcw,
  LayoutGrid,
  List,
  Edit3,
  Trash2,
  CheckCircle2,
  Package,
  Flame,
  Sparkles,
  Landmark,
  SlidersHorizontal,
  Minus,
  Tag,
  Image as ImageIcon,
  Layers,
  ChevronRight,
  ChevronLeft,
  DollarSign,
  Ticket,
  X,
} from "lucide-react";
import { adminAuthService } from "../../utils/adminAuthService";
import { productService } from "../../utils/productService";
import ProductImageManager from "../../components/admin/ProductImageManager";
import KingletProductModal from "../../components/Products/KingletProductModal";

export default function AdminProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const pathEnd = location.pathname.split("/").filter(Boolean).pop();
  const activeTab = searchParams.get("tab") === "attributes" || pathEnd === "attributes" ? "attributes" : "products";

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [woodFilter, setWoodFilter] = useState("ALL");
  const [stockFilter, setStockFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [placementFilter, setPlacementFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(12);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [viewMode, setViewMode] = useState("table"); // "table" | "grid"
  const [modalTab, setModalTab] = useState("basic"); // "basic" | "pricing" | "media" | "visibility"
  const [toastMsg, setToastMsg] = useState(null);

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2600);
  };

  // Attributes State
  const [attributes, setAttributes] = useState([]);
  const [attrLoading, setAttrLoading] = useState(false);
  const [newValForm, setNewValForm] = useState({ attrId: "", value: "", code: "" });

  const fetchAttributes = async () => {
    setAttrLoading(true);
    try {
      const res = await adminAuthService.fetch("/api/v1/admin/attributes");
      setAttributes(res.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setAttrLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === "attributes") {
      Promise.resolve().then(() => fetchAttributes());
    }
  }, [activeTab]);

  const handleAddAttributeValue = async (e, attrId) => {
    e.preventDefault();
    if (!newValForm.value) return;
    try {
      const autoCode = newValForm.value.toLowerCase().replace(/[^a-z0-9]+/g, "_");
      await adminAuthService.fetch(`/api/v1/admin/attributes/${attrId}/values`, {
        method: "POST",
        body: JSON.stringify({
          value: newValForm.value,
          code: autoCode,
          displayOrder: 10,
        }),
      });
      setNewValForm({ attrId: "", value: "", code: "" });
      fetchAttributes();
    } catch (err) {
      alert("Failed to add attribute value: " + err.message);
    }
  };

  const handleDeleteAttributeValue = async (valId) => {
    if (!window.confirm("Remove this attribute value?")) return;
    try {
      await adminAuthService.fetch(`/api/v1/admin/attributes/values/${valId}`, {
        method: "DELETE",
      });
      fetchAttributes();
    } catch (err) {
      alert("Failed to delete value: " + err.message);
    }
  };

  const handleDeleteAttribute = async (attrId, attrName) => {
    if (!window.confirm(`Delete attribute "${attrName}" and all its values?`)) return;
    try {
      await adminAuthService.fetch(`/api/v1/admin/attributes/${attrId}`, {
        method: "DELETE",
      });
      showToast(`Deleted attribute "${attrName}"`);
      fetchAttributes();
    } catch (err) {
      alert("Failed to delete attribute: " + err.message);
    }
  };

  const [newAttrForm, setNewAttrForm] = useState({ name: "", code: "" });
  const [creatingAttr, setCreatingAttr] = useState(false);

  const handleCreateAttribute = async (e) => {
    e.preventDefault();
    const cleanName = newAttrForm.name.trim();
    if (!cleanName) return;
    setCreatingAttr(true);
    try {
      const cleanCode = (newAttrForm.code || cleanName).trim().toUpperCase().replace(/[^A-Z0-9]+/g, "_");
      await adminAuthService.fetch("/api/v1/admin/attributes", {
        method: "POST",
        body: JSON.stringify({ name: cleanName, code: cleanCode }),
      });
      setNewAttrForm({ name: "", code: "" });
      showToast(`Created attribute "${cleanName}"`);
      fetchAttributes();
    } catch (err) {
      alert("Failed to create attribute: " + (err.message || "Unknown error"));
    } finally {
      setCreatingAttr(false);
    }
  };

  // Selection for bulk actions
  const [selectedIds, setSelectedIds] = useState([]);
  const [bulkLoading, setBulkLoading] = useState(false);

  // Modal State (Create / Edit)
  const [editingProduct, setEditingProduct] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState(null);
  const [previewProduct, setPreviewProduct] = useState(null);

  // Form Fields
  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    sku: "",
    parentCategoryId: "",
    childCategoryId: "",
    categoryId: "",
    primaryMaterial: "Seasoned Mahogany",
    dimensions: "6.5 ft x 6.0 ft (King Size)",
    finishType: "High-Gloss Italian PU",
    hardware: "Hydraulic Soft-Closing German Fittings",
    seasoningMethod: "Chemical vacuum-pressure impregnation + Kiln dried (10% moisture)",
    regularPrice: 35000,
    basePrice: 35000,
    oldPrice: "",
    discountMode: "NONE", // "NONE", "PERCENT", "CUSTOM"
    discountPercent: 0,
    badge: "NEW",
    couponCode: "",
    isOffer: false,
    isNewArrival: false,
    isShowroomClassic: false,
    initialStock: 5,
    stockCount: 5,
    description: "",
    images: [""],
    isActive: true,
    inStock: true,
  });

  // Category Hierarchy Helpers (3-Tier: Level 1 Parent -> Level 2 Subcategory -> Level 3 Child Category)
  const parentCategories = useMemo(() => {
    return categories.filter((c) => !c.parentId || c.level === 1);
  }, [categories]);

  const currentSubcategories = useMemo(() => {
    if (!formData.parentCategoryId) return [];
    return categories.filter((c) => {
      if (c.level === 2) {
        return c.parentId === formData.parentCategoryId || c.rootParentId === formData.parentCategoryId;
      }
      return c.parentId === formData.parentCategoryId;
    });
  }, [categories, formData.parentCategoryId]);

  const currentChildCategories = useMemo(() => {
    if (!formData.subCategoryId) return [];
    return categories.filter((c) => {
      if (c.level === 3) {
        return c.parentId === formData.subCategoryId || c.subParentId === formData.subCategoryId;
      }
      return c.parentId === formData.subCategoryId;
    });
  }, [categories, formData.subCategoryId]);

  const selectedParentObj = useMemo(() => {
    return categories.find((c) => c.id === formData.parentCategoryId);
  }, [categories, formData.parentCategoryId]);

  const selectedSubObj = useMemo(() => {
    return categories.find((c) => c.id === formData.subCategoryId);
  }, [categories, formData.subCategoryId]);

  const selectedChildObj = useMemo(() => {
    return categories.find((c) => c.id === formData.childCategoryId);
  }, [categories, formData.childCategoryId]);

  const handleParentCategoryChange = (parentId) => {
    const matchingSubs = categories.filter((c) => {
      if (c.level === 2) return c.parentId === parentId || c.rootParentId === parentId;
      return c.parentId === parentId;
    });
    const defaultSub = matchingSubs.length > 0 ? matchingSubs[0].id : "";
    setFormData((prev) => ({
      ...prev,
      parentCategoryId: parentId,
      subCategoryId: defaultSub,
      childCategoryId: "",
      categoryId: defaultSub || parentId,
    }));
  };

  const handleSubCategoryChange = (subId) => {
    setFormData((prev) => ({
      ...prev,
      subCategoryId: subId,
      childCategoryId: "",
      categoryId: subId || prev.parentCategoryId,
    }));
  };

  const handleChildCategoryChange = (childId) => {
    setFormData((prev) => ({
      ...prev,
      childCategoryId: childId,
      categoryId: childId || prev.subCategoryId || prev.parentCategoryId,
    }));
  };

  const handleRegularPriceChange = (val) => {
    const regNum = Number(val) || 0;
    setFormData((prev) => {
      if (prev.discountMode === "PERCENT" && Number(prev.discountPercent) > 0) {
        const pct = Number(prev.discountPercent);
        const selling = Math.round(regNum * (1 - pct / 100));
        return {
          ...prev,
          regularPrice: val,
          oldPrice: regNum,
          basePrice: selling,
          badge: `${pct}% OFF`,
        };
      } else if (prev.discountMode === "CUSTOM") {
        const selling = Number(prev.basePrice) || 0;
        const diff = regNum - selling;
        const pct = regNum > 0 && diff > 0 ? Math.round((diff / regNum) * 100) : 0;
        return {
          ...prev,
          regularPrice: val,
          oldPrice: regNum,
          discountPercent: pct,
          badge: pct > 0 ? `${pct}% OFF` : (prev.badge?.includes("% OFF") ? "" : prev.badge),
        };
      }
      return {
        ...prev,
        regularPrice: val,
        basePrice: regNum,
        oldPrice: "",
        discountPercent: 0,
      };
    });
  };

  const handleSetDiscountMode = (mode) => {
    setFormData((prev) => {
      const regNum = Number(prev.regularPrice || prev.basePrice || prev.oldPrice) || 0;
      if (mode === "NONE") {
        return {
          ...prev,
          discountMode: "NONE",
          regularPrice: regNum,
          basePrice: regNum,
          oldPrice: "",
          discountPercent: 0,
          badge: prev.badge?.includes("% OFF") ? "" : prev.badge,
        };
      } else if (mode === "PERCENT") {
        const pct = Number(prev.discountPercent) > 0 ? Number(prev.discountPercent) : 15;
        const selling = Math.round(regNum * (1 - pct / 100));
        return {
          ...prev,
          discountMode: "PERCENT",
          regularPrice: regNum,
          oldPrice: regNum,
          discountPercent: pct,
          basePrice: selling,
          badge: `${pct}% OFF`,
          couponCode: "", // Discount products cannot have coupon offers
        };
      } else if (mode === "CUSTOM") {
        const curSelling = Number(prev.basePrice) > 0 && Number(prev.basePrice) < regNum
          ? Number(prev.basePrice)
          : Math.round(regNum * 0.85);
        const diff = regNum - curSelling;
        const pct = diff > 0 ? Math.round((diff / regNum) * 100) : 0;
        return {
          ...prev,
          discountMode: "CUSTOM",
          regularPrice: regNum,
          oldPrice: regNum,
          basePrice: curSelling,
          discountPercent: pct,
          badge: pct > 0 ? `${pct}% OFF` : prev.badge,
          couponCode: "", // Discount products cannot have coupon offers
        };
      }
      return prev;
    });
  };

  const handleSetDiscountPercent = (pctVal) => {
    const pct = Math.max(0, Math.min(90, Number(pctVal) || 0));
    setFormData((prev) => {
      const regNum = Number(prev.regularPrice || prev.basePrice || prev.oldPrice) || 0;
      if (pct === 0) {
        return {
          ...prev,
          discountPercent: 0,
          discountMode: "NONE",
          regularPrice: regNum,
          basePrice: regNum,
          oldPrice: "",
          badge: prev.badge?.includes("% OFF") ? "" : prev.badge,
        };
      }
      const selling = Math.round(regNum * (1 - pct / 100));
      return {
        ...prev,
        discountPercent: pct,
        discountMode: "PERCENT",
        regularPrice: regNum,
        oldPrice: regNum,
        basePrice: selling,
        badge: `${pct}% OFF`,
        couponCode: "", // Discount products cannot have coupons
      };
    });
  };

  const handleCustomSellingPriceChange = (val) => {
    const selling = Number(val) || 0;
    setFormData((prev) => {
      const regNum = Number(prev.regularPrice || prev.oldPrice || prev.basePrice) || 0;
      const diff = regNum - selling;
      const pct = regNum > 0 && diff > 0 ? Math.round((diff / regNum) * 100) : 0;
      return {
        ...prev,
        basePrice: val,
        discountMode: pct > 0 ? "CUSTOM" : "NONE",
        discountPercent: pct,
        oldPrice: pct > 0 ? regNum : "",
        badge: pct > 0 ? `${pct}% OFF` : (prev.badge?.includes("% OFF") ? "" : prev.badge),
        couponCode: pct > 0 ? "" : prev.couponCode,
      };
    });
  };

  const AUTHENTIC_WOODS = [
    "Seasoned Mahogany",
    "Black Plum Wood",
    "Engineering Processed Wood",
    "Canadian Oak Veneer",
    "German Oak Veneer Wood",
  ];

  // Fetch categories for dropdowns
  const fetchCategories = useCallback(async () => {
    try {
      const res = await adminAuthService.fetch("/api/v1/admin/categories");
      const cats = res.data || [];
      setCategories(cats);
      if (cats.length > 0) {
        const rootCats = cats.filter((c) => !c.parentId || c.level === 1);
        const defaultParent = rootCats[0] || cats[0];
        const matchingSubs = defaultParent
          ? cats.filter((c) => (c.level === 2 && (c.parentId === defaultParent.id || c.rootParentId === defaultParent.id)) || c.parentId === defaultParent.id)
          : [];
        const defaultSub = matchingSubs[0]?.id || "";
        setFormData((prev) => {
          if (prev.categoryId) return prev;
          return {
            ...prev,
            parentCategoryId: defaultParent?.id || "",
            subCategoryId: defaultSub,
            childCategoryId: "",
            categoryId: defaultSub || defaultParent?.id || "",
          };
        });
      }
    } catch {
      // Non-blocking
    }
  }, []);

  // Fetch products with filters
  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const query = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        category: categoryFilter,
        wood: woodFilter,
        stock: stockFilter,
        status: statusFilter,
        ...(placementFilter !== "ALL" ? { placement: placementFilter } : {}),
        search,
      });

      const res = await adminAuthService.fetch(`/api/v1/admin/products?${query.toString()}`);
      setProducts(res.data || []);
      const total = res.pagination?.total ?? (res.data?.length || 0);
      const computedPages = res.pagination?.totalPages || res.pagination?.pages || Math.ceil(total / Number(limit)) || 1;
      setTotalPages(computedPages);
      setTotalCount(total);
    } catch (err) {
      setError(err.message || "Failed to load products");
    } finally {
      setLoading(false);
    }
  }, [page, limit, categoryFilter, woodFilter, stockFilter, statusFilter, placementFilter, search]);

  useEffect(() => {
    Promise.resolve().then(() => fetchCategories());
  }, [fetchCategories]);

  // Trigger product loads cleanly (debouncing when only `search` changes)
  const prevSearchRef = useRef(search);
  useEffect(() => {
    if (prevSearchRef.current !== search) {
      prevSearchRef.current = search;
      const timer = setTimeout(() => {
        if (page !== 1) {
          setPage(1);
        } else {
          fetchProducts();
        }
      }, 300);
      return () => clearTimeout(timer);
    }
    Promise.resolve().then(() => fetchProducts());
  }, [fetchProducts, search, page]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchProducts();
  };

  const handleResetFilters = () => {
    setSearch("");
    setCategoryFilter("ALL");
    setWoodFilter("ALL");
    setStockFilter("ALL");
    setStatusFilter("ALL");
    setPlacementFilter("ALL");
    setPage(1);
  };

  const handleQuickStockAdjust = async (product, delta) => {
    const nextQty = Math.max(0, Number(product.stockCount || 0) + delta);
    // Optimistic update
    setProducts((prev) =>
      prev.map((p) => (p.id === product.id ? { ...p, stockCount: nextQty, inStock: nextQty > 0 } : p))
    );
    try {
      await adminAuthService.fetch("/api/v1/admin/inventory/adjust", {
        method: "POST",
        body: JSON.stringify({
          productId: product.id,
          newQuantity: nextQty,
          reason: "ADMIN_INLINE_ADJUST",
        }),
      });
      productService.invalidateCache();
      showToast(`Stock for "${product.name}" updated to ${nextQty}`);
    } catch (err) {
      fetchProducts();
      showToast(`Stock update failed: ${err.message}`);
    }
  };

  const handleOpenCreateModal = () => {
    setEditingProduct(null);
    const rootCats = categories.filter((c) => !c.parentId || c.level === 1);
    const defaultParent = rootCats[0] || categories[0];
    const matchingSubs = defaultParent
      ? categories.filter((c) => (c.level === 2 && (c.parentId === defaultParent.id || c.rootParentId === defaultParent.id)) || c.parentId === defaultParent.id)
      : [];
    const defaultSub = matchingSubs[0]?.id || "";

    setFormData({
      name: "",
      slug: "",
      sku: `KL-${Math.floor(100 + Math.random() * 900)}`,
      parentCategoryId: defaultParent?.id || "",
      subCategoryId: defaultSub,
      childCategoryId: "",
      categoryId: defaultSub || defaultParent?.id || "",
      primaryMaterial: "",
      dimensions: "",
      finishType: "",
      hardware: "",
      seasoningMethod: "",
      regularPrice: 35000,
      basePrice: 35000,
      oldPrice: "",
      discountMode: "NONE",
      discountPercent: 0,
      badge: "NEW",
      couponCode: "",
      isOffer: false,
      isNewArrival: true,
      isShowroomClassic: false,
      initialStock: 6,
      stockCount: 6,
      description: "",
      images: ["https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1000&q=80"],
      isActive: true,
      inStock: true,
    });
    setModalTab("basic");
    setModalError(null);
    setIsModalOpen(true);
  };

  const handlePreviewFromModal = () => {
    const rawImages = Array.isArray(formData.images) ? formData.images : [formData.images];
    let safeImages = rawImages
      .map((img) => (typeof img === "object" ? img?.url : img))
      .filter((url) => typeof url === "string" && url.trim().length > 0);

    if (safeImages.length === 0) {
      safeImages = ["https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1000&q=80"];
    }

    const matchedCategory = categories.find((c) => String(c.id) === String(formData.categoryId));
    const basePriceNum = Number(formData.basePrice || formData.regularPrice || 0);
    const oldPriceNum = (formData.discountMode !== "NONE" && formData.oldPrice && Number(formData.oldPrice) > basePriceNum)
      ? Number(formData.oldPrice)
      : null;
    const computedDiscount =
      oldPriceNum && oldPriceNum > basePriceNum
        ? Math.round(((oldPriceNum - basePriceNum) / oldPriceNum) * 100)
        : 0;

    const previewItem = {
      id: editingProduct?.id || "preview-temp",
      name: formData.name || "Untitled Product Preview",
      sku: formData.sku || "KL-PREVIEW",
      category: matchedCategory?.name || "Kinglet Collection",
      priceBDT: basePriceNum,
      basePrice: basePriceNum,
      oldPriceBDT: oldPriceNum,
      oldPrice: oldPriceNum,
      couponCode: formData.couponCode ? formData.couponCode.trim() : null,
      badge: formData.badge || (computedDiscount > 0 ? `${computedDiscount}% OFF` : ""),
      image: safeImages[0],
      images: safeImages,
      woodType: formData.primaryMaterial || "Authentic Seasoned Timber",
      finish: formData.finishType || "Italian PU Lacquer",
      dimensions: formData.dimensions || "Standard Factory Dimensions",
      hardware: formData.hardware || "Hydraulic Soft-Closing German Fittings",
      seasoningMethod: formData.seasoningMethod || "Chemical vacuum-pressure impregnation + Kiln dried (10% moisture)",
      description: formData.description || "Handcrafted masterwork seasoned with chemical pressure vacuum autoclave.",
      inStock: formData.inStock !== false,
      isActive: formData.isActive !== false,
      slug: formData.slug || (formData.name ? formData.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") : "preview"),
      rating: 5.0,
      reviewsCount: 16,
      stockCount: Number(formData.stockCount || 5),
    };

    setPreviewProduct(previewItem);
  };

  const handlePreviewFromRow = (p) => {
    let rawImages = [];
    if (p.imageObjects && p.imageObjects.length > 0) {
      rawImages = p.imageObjects.map((img) => (typeof img === "object" ? img?.url : img));
    } else if (p.images && p.images.length > 0) {
      rawImages = p.images.map((img) => (typeof img === "object" ? img?.url : img));
    } else if (p.image) {
      rawImages = [p.image];
    }

    const safeImages = rawImages.filter((url) => typeof url === "string" && url.trim().length > 0);
    if (safeImages.length === 0) {
      safeImages.push("https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1000&q=80");
    }

    const matchedCategory = p.category?.name || categories.find((c) => String(c.id) === String(p.categoryId))?.name;
    const basePriceNum = Number(p.priceBDT || p.basePrice || 0);
    const oldPriceNum = p.oldPriceBDT ? Number(p.oldPriceBDT) : (p.oldPrice ? Number(p.oldPrice) : null);

    setPreviewProduct({
      ...p,
      name: p.name,
      sku: p.sku || "KL-SERIES",
      category: matchedCategory || "Kinglet Collection",
      priceBDT: basePriceNum,
      oldPriceBDT: oldPriceNum,
      badge: p.badge || "",
      image: safeImages[0],
      images: safeImages,
      woodType: p.woodType || p.primaryMaterial || "Authentic Seasoned Timber",
      finish: p.finish || p.finishType || "Italian PU Lacquer",
      dimensions: p.dimensions || "Standard Factory Dimensions",
      hardware: p.hardware || "Hydraulic Soft-Closing German Fittings",
      seasoningMethod: p.seasoningMethod || "Chemical vacuum-pressure impregnation + Kiln dried (10% moisture)",
      description: p.description || "",
      inStock: p.inStock !== false,
      isActive: p.isActive !== false,
      slug: p.slug,
      rating: 5.0,
      reviewsCount: 16,
    });
  };

  const handleOpenEditModal = (p) => {
    setEditingProduct(p);
    const hasDiscount = p.oldPriceBDT && Number(p.oldPriceBDT) > Number(p.priceBDT);
    const regularPrice = hasDiscount ? Number(p.oldPriceBDT) : Number(p.priceBDT);
    const sellingPrice = Number(p.priceBDT);
    const discountPercent = hasDiscount
      ? Math.round(((regularPrice - sellingPrice) / regularPrice) * 100)
      : 0;

    // Detect Parent Category, Subcategory, and Child Category from p.categoryId
    const foundCat = categories.find((c) => c.id === p.categoryId);
    let parentCatId = "";
    let subCatId = "";
    let childCatId = "";

    if (foundCat) {
      if (foundCat.level === 3 || foundCat.subParentId || (foundCat.parent?.parentId)) {
        // Level 3 child category (e.g. King Size Bed, 2 Door Almirah)
        parentCatId = foundCat.rootParentId || foundCat.parent?.parent?.id || "";
        subCatId = foundCat.subParentId || foundCat.parentId || "";
        childCatId = foundCat.id;
      } else if (foundCat.parentId) {
        // Level 2 subcategory (e.g. Bed, Almirah, Dressing Table)
        parentCatId = foundCat.parentId;
        subCatId = foundCat.id;
        childCatId = "";
      } else {
        // Level 1 root category (e.g. Bedroom, Living Room)
        parentCatId = foundCat.id;
        subCatId = "";
        childCatId = "";
      }
    } else {
      const rootCategories = categories.filter((c) => !c.parentId || c.level === 1);
      parentCatId = rootCategories[0]?.id || "";
      subCatId = "";
      childCatId = "";
    }

    setFormData({
      name: p.name,
      slug: p.slug,
      sku: p.sku,
      parentCategoryId: parentCatId,
      subCategoryId: subCatId,
      childCategoryId: childCatId,
      categoryId: childCatId || subCatId || parentCatId || p.categoryId,
      primaryMaterial: p.woodType || p.primaryMaterial || "Seasoned Mahogany",
      dimensions: p.dimensions || "6.5 ft x 6.0 ft",
      finishType: p.finish || p.finishType || "High-Gloss Italian PU",
      hardware: p.hardware || "Hydraulic Soft-Closing German Fittings",
      seasoningMethod: p.seasoningMethod || "Chemical vacuum-pressure impregnation + Kiln dried (10% moisture)",
      regularPrice,
      basePrice: sellingPrice,
      oldPrice: hasDiscount ? p.oldPriceBDT : "",
      discountMode: hasDiscount ? "PERCENT" : "NONE",
      discountPercent,
      badge: p.badge || "",
      couponCode: hasDiscount ? "" : (p.couponCode || ""),
      isOffer: Boolean(p.isOffer),
      isNewArrival: Boolean(p.isNewArrival),
      isShowroomClassic: Boolean(p.isShowroomClassic),
      stockCount: p.stockCount,
      description: p.description || "",
      images: p.imageObjects && p.imageObjects.length > 0 ? p.imageObjects : (p.images && p.images.length > 0 ? p.images : [p.image]),
      isActive: p.isActive,
      inStock: p.inStock,
    });
    setModalTab("basic");
    setModalError(null);
    setIsModalOpen(true);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setModalLoading(true);
    setModalError(null);

    try {
      if (!formData.name?.trim()) {
        setModalTab("basic");
        throw new Error("Product Name is required.");
      }
      if (!formData.sku?.trim()) {
        setModalTab("basic");
        throw new Error("SKU Code is required.");
      }
      if (!formData.primaryMaterial?.trim() || !formData.finishType?.trim() || !formData.dimensions?.trim()) {
        setModalTab("basic");
        throw new Error("Primary Timber, Finish Type, and Dimensions are required.");
      }
      if (!formData.regularPrice || Number(formData.regularPrice) <= 0) {
        setModalTab("pricing");
        throw new Error("Regular Price must be greater than ৳0.");
      }
      if (!formData.description?.trim()) {
        setModalTab("basic");
        throw new Error("Craftsmanship Description is required.");
      }

      const targetCatId =
        formData.childCategoryId ||
        formData.subCategoryId ||
        formData.parentCategoryId ||
        formData.categoryId ||
        categories[0]?.id;
      if (!targetCatId) {
        throw new Error("Please select or create a category first.");
      }

      const finalBasePrice = Number(formData.basePrice || formData.regularPrice || 0);
      const hasDiscountToSave =
        formData.discountMode !== "NONE" &&
        formData.oldPrice &&
        Number(formData.oldPrice) > finalBasePrice;
      const finalOldPrice = hasDiscountToSave ? Number(formData.oldPrice) : null;
      // Coupons strictly permitted ONLY on Fixed Price products. Discounted products CANNOT have coupon codes.
      const finalCouponCode = hasDiscountToSave
        ? null
        : (formData.couponCode && formData.couponCode.trim() ? formData.couponCode.trim() : null);
      const rawBadge = (formData.badge || "").trim();
      const finalBadge = (formData.discountMode === "NONE" && rawBadge.includes("% OFF"))
        ? null
        : (rawBadge || null);

      if (editingProduct) {
        // PUT update
        await adminAuthService.fetch(`/api/v1/admin/products/${editingProduct.id}`, {
          method: "PUT",
          body: JSON.stringify({
            ...formData,
            categoryId: targetCatId,
            basePrice: finalBasePrice,
            oldPrice: finalOldPrice,
            couponCode: finalCouponCode,
            badge: finalBadge,
            isOffer: Boolean(formData.isOffer),
            isNewArrival: Boolean(formData.isNewArrival),
            isShowroomClassic: Boolean(formData.isShowroomClassic),
            stockCount: Number(formData.stockCount || 5),
          }),
        });
      } else {
        // POST create
        const autoSlug = (formData.slug || formData.name).trim().toLowerCase().replace(/[^a-z0-9]+/g, "-");
        await adminAuthService.fetch("/api/v1/admin/products", {
          method: "POST",
          body: JSON.stringify({
            ...formData,
            categoryId: targetCatId,
            slug: autoSlug,
            basePrice: finalBasePrice,
            oldPrice: finalOldPrice,
            couponCode: finalCouponCode,
            badge: finalBadge,
            isOffer: Boolean(formData.isOffer),
            isNewArrival: Boolean(formData.isNewArrival),
            isShowroomClassic: Boolean(formData.isShowroomClassic),
            initialStock: Number(formData.initialStock || formData.stockCount || 5),
          }),
        });
      }

      setIsModalOpen(false);
      productService.invalidateCache();
      fetchProducts();
    } catch (err) {
      setModalError(err.message || "Failed to save product");
    } finally {
      setModalLoading(false);
    }
  };

  const handleDeleteProduct = async (id, name, hasOrders = false) => {
    const confirmMsg = hasOrders
      ? `Product "${name}" has customer order history. Deleting it will safely move it to Archive so customer records remain intact. Proceed?`
      : `Are you sure you want to permanently delete "${name}"? This action cannot be undone.`;

    if (!window.confirm(confirmMsg)) return;

    try {
      await adminAuthService.fetch(`/api/v1/admin/products/${id}`, {
        method: "DELETE",
      });
      productService.invalidateCache();
      fetchProducts();
    } catch (err) {
      alert(err.message || "Failed to delete product");
    }
  };

  const handleRestoreProduct = async (id, _name) => {
    try {
      await adminAuthService.fetch(`/api/v1/admin/products/${id}`, {
        method: "PUT",
        body: JSON.stringify({ isActive: true, inStock: true }),
      });
      productService.invalidateCache();
      fetchProducts();
    } catch (err) {
      alert(err.message || "Failed to restore product");
    }
  };

  const handleQuickTogglePlacement = async (productId, field) => {
    try {
      const res = await adminAuthService.fetch(`/api/v1/admin/products/${productId}/toggle-placement`, {
        method: "PATCH",
        body: JSON.stringify({ field }),
      });
      if (res.success) {
        setProducts((prev) =>
          prev.map((p) => (p.id === productId ? { ...p, [field]: res.data[field] } : p))
        );
        productService.invalidateCache();
        showToast("Storefront placement updated!");
      }
    } catch (err) {
      showToast(`Failed to update placement: ${err.message}`);
    }
  };

  const handleBulkAction = async (action) => {
    if (selectedIds.length === 0) return;
    if (action === "delete" && !window.confirm(`Delete/Archive ${selectedIds.length} selected products?`)) {
      return;
    }
    setBulkLoading(true);
    try {
      await adminAuthService.fetch("/api/v1/admin/products/bulk", {
        method: "POST",
        body: JSON.stringify({ productIds: selectedIds, action }),
      });
      setSelectedIds([]);
      productService.invalidateCache();
      fetchProducts();
    } catch (err) {
      alert(err.message || "Bulk action failed");
    } finally {
      setBulkLoading(false);
    }
  };

  const toggleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedIds(products.map((p) => p.id));
    } else {
      setSelectedIds([]);
    }
  };

  const toggleSelectProduct = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  return (
    <div>
      {/* Floating Live Feedback Toast */}
      {toastMsg && (
        <div
          style={{
            position: "fixed",
            bottom: "24px",
            right: "24px",
            zIndex: 9999,
            background: "#0f172a",
            color: "#ffffff",
            padding: "11px 16px",
            borderRadius: "10px",
            boxShadow: "0 14px 30px rgba(15,23,42,0.28)",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            fontSize: "13px",
            fontWeight: 600,
          }}
        >
          <CheckCircle2 size={16} color="#22c55e" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Header Card */}
      <div style={{ background: "#ffffff", borderRadius: "12px", border: "1px solid #e2e8f0", padding: "18px 22px", marginBottom: "18px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "16px", boxShadow: "0 1px 3px rgba(15,23,42,0.04)" }}>
        <div>
          <h1 style={{ fontSize: "22px", fontWeight: 800, color: "#0f172a", margin: "0 0 3px", letterSpacing: "-0.3px" }}>
            {activeTab === "attributes" ? "Product Attributes & Specifications" : "Furniture Catalog & SKU Management"}
          </h1>
          <p style={{ fontSize: "13px", color: "#64748b", margin: 0 }}>
            {activeTab === "attributes"
              ? "Configure timber species, dimensions, and polish finishes."
              : `${totalCount} handcrafted Kinglet furniture pieces synced live with storefront & inventory.`}
          </p>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          {activeTab === "products" && (
            <button
              onClick={handleOpenCreateModal}
              style={{
                padding: "10px 18px",
                background: "linear-gradient(135deg, #ec2226 0%, #c81e1e 100%)",
                color: "#ffffff",
                border: "none",
                borderRadius: "9px",
                fontSize: "13.5px",
                fontWeight: 700,
                cursor: "pointer",
                boxShadow: "0 4px 12px rgba(236, 34, 38, 0.28)",
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
              }}
            >
              <Plus size={17} strokeWidth={2.6} color="#ffffff" />
              <span>Add New Furniture Piece</span>
            </button>
          )}
        </div>
      </div>

      {/* Modern Segmented Tabs */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px", marginBottom: "16px" }}>
        <div style={{ display: "inline-flex", gap: "6px", background: "#e2e8f0", padding: "4px", borderRadius: "10px" }}>
          <button
            onClick={() => setSearchParams({})}
            style={{
              padding: "8px 16px",
              border: "none",
              borderRadius: "7px",
              background: activeTab === "products" ? "#ffffff" : "transparent",
              color: activeTab === "products" ? "#0f172a" : "#475569",
              fontWeight: activeTab === "products" ? 700 : 600,
              fontSize: "13px",
              cursor: "pointer",
              boxShadow: activeTab === "products" ? "0 1px 3px rgba(15,23,42,0.12)" : "none",
              display: "inline-flex",
              alignItems: "center",
              gap: "7px",
            }}
          >
            <Package size={15} color={activeTab === "products" ? "#ec2226" : "#64748b"} />
            <span>All Products ({totalCount})</span>
          </button>
          <button
            onClick={() => setSearchParams({ tab: "attributes" })}
            style={{
              padding: "8px 16px",
              border: "none",
              borderRadius: "7px",
              background: activeTab === "attributes" ? "#ffffff" : "transparent",
              color: activeTab === "attributes" ? "#0f172a" : "#475569",
              fontWeight: activeTab === "attributes" ? 700 : 600,
              fontSize: "13px",
              cursor: "pointer",
              boxShadow: activeTab === "attributes" ? "0 1px 3px rgba(15,23,42,0.12)" : "none",
              display: "inline-flex",
              alignItems: "center",
              gap: "7px",
            }}
          >
            <SlidersHorizontal size={15} color={activeTab === "attributes" ? "#ec2226" : "#64748b"} />
            <span>Manage Attributes ({attributes.length})</span>
          </button>
        </div>

        {activeTab === "products" && (
          <div style={{ display: "inline-flex", alignItems: "center", gap: "6px", background: "#ffffff", padding: "4px", borderRadius: "9px", border: "1px solid #e2e8f0" }}>
            <button
              type="button"
              onClick={() => setViewMode("table")}
              style={{
                padding: "6px 12px",
                borderRadius: "6px",
                border: "none",
                background: viewMode === "table" ? "#0f172a" : "transparent",
                color: viewMode === "table" ? "#ffffff" : "#64748b",
                fontSize: "12px",
                fontWeight: 700,
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: "5px",
              }}
            >
              <List size={14} />
              <span>Table</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              style={{
                padding: "6px 12px",
                borderRadius: "6px",
                border: "none",
                background: viewMode === "grid" ? "#0f172a" : "transparent",
                color: viewMode === "grid" ? "#ffffff" : "#64748b",
                fontSize: "12px",
                fontWeight: 700,
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: "5px",
              }}
            >
              <LayoutGrid size={14} />
              <span>Cards</span>
            </button>
          </div>
        )}
      </div>

      {/* ====================================================================== */}
      {/* ATTRIBUTES TAB */}
      {/* ====================================================================== */}
      {activeTab === "attributes" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "20px" }}>
          {/* Create Attribute Inline Bar */}
          <form
            onSubmit={handleCreateAttribute}
            style={{
              gridColumn: "1 / -1",
              background: "#ffffff",
              borderRadius: "12px",
              border: "1px solid #e2e8f0",
              padding: "16px 20px",
              display: "flex",
              alignItems: "center",
              gap: "12px",
              flexWrap: "wrap",
            }}
          >
            <span style={{ fontSize: "13px", fontWeight: 800, color: "#0f172a" }}>Create Attribute:</span>
            <input
              type="text"
              placeholder="Name (e.g. Polish Finish, Seating Capacity)"
              value={newAttrForm.name}
              onChange={(e) => setNewAttrForm({ ...newAttrForm, name: e.target.value })}
              style={{ flex: "1 1 220px", padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "8px", fontSize: "13px", outline: "none" }}
            />
            <input
              type="text"
              placeholder="Code (optional, e.g. POLISH_FINISH)"
              value={newAttrForm.code}
              onChange={(e) => setNewAttrForm({ ...newAttrForm, code: e.target.value })}
              style={{ flex: "0 1 200px", padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "8px", fontSize: "13px", fontFamily: "monospace", outline: "none" }}
            />
            <button
              type="submit"
              disabled={creatingAttr || !newAttrForm.name.trim()}
              style={{
                padding: "8px 16px",
                background: creatingAttr ? "#94a3b8" : "#ec2226",
                color: "#fff",
                border: "none",
                borderRadius: "8px",
                fontSize: "13px",
                fontWeight: 700,
                cursor: creatingAttr ? "not-allowed" : "pointer",
              }}
            >
              {creatingAttr ? "Adding..." : "+ Create Attribute"}
            </button>
          </form>

          {attrLoading ? (
            <div style={{ padding: "48px", textAlign: "center", color: "#64748b", gridColumn: "1 / -1" }}>Loading attributes...</div>
          ) : attributes.length === 0 ? (
            <div style={{ padding: "48px", textAlign: "center", color: "#94a3b8", gridColumn: "1 / -1" }}>No attributes found.</div>
          ) : (
            attributes.map((attr) => (
              <div key={attr.id} style={{ background: "#ffffff", borderRadius: "12px", border: "1px solid #e2e8f0", padding: "20px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px", gap: "8px" }}>
                  <div>
                    <h3 style={{ fontSize: "16px", fontWeight: 800, color: "#0f172a", margin: "0 0 2px" }}>{attr.name}</h3>
                    <span style={{ fontSize: "11px", color: "#64748b", fontFamily: "monospace" }}>code: {attr.code}</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <span style={{ fontSize: "11px", fontWeight: 700, padding: "2px 8px", borderRadius: "10px", background: "#f1f5f9", color: "#334155" }}>
                      {attr.values?.length || 0} Options
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDeleteAttribute(attr.id, attr.name)}
                      title={`Delete ${attr.name}`}
                      style={{ background: "#fef2f2", border: "1px solid #fecaca", color: "#dc2626", padding: "3px 8px", borderRadius: "6px", fontSize: "11px", fontWeight: 700, cursor: "pointer" }}
                    >
                      Delete
                    </button>
                  </div>
                </div>

                {/* Values list */}
                <div style={{ display: "flex", flexDirection: "column", gap: "6px", marginBottom: "16px" }}>
                  {(attr.values || []).map((val) => (
                    <div key={val.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 12px", background: "#f8fafc", borderRadius: "6px", border: "1px solid #f1f5f9" }}>
                      <span style={{ fontSize: "13px", fontWeight: 600, color: "#1e293b" }}>{val.value}</span>
                      <button
                        onClick={() => handleDeleteAttributeValue(val.id)}
                        style={{ background: "none", border: "none", color: "#dc2626", fontSize: "12px", cursor: "pointer", fontWeight: 700 }}
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>

                {/* Add new value input */}
                <form
                  onSubmit={(e) => handleAddAttributeValue(e, attr.id)}
                  style={{ display: "flex", gap: "8px" }}
                >
                  <input
                    type="text"
                    placeholder={`Add new ${attr.name.toLowerCase()}...`}
                    value={newValForm.attrId === attr.id ? newValForm.value : ""}
                    onChange={(e) => setNewValForm({ attrId: attr.id, value: e.target.value, code: "" })}
                    style={{ flexGrow: 1, padding: "6px 10px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "12px", outline: "none" }}
                  />
                  <button
                    type="submit"
                    style={{ padding: "6px 12px", background: "#0f172a", color: "#fff", border: "none", borderRadius: "6px", fontSize: "12px", fontWeight: 700, cursor: "pointer" }}
                  >
                    + Add
                  </button>
                </form>
              </div>
            ))
          )}
        </div>
      )}

      {/* ====================================================================== */}
      {/* PRODUCTS TAB */}
      {/* ====================================================================== */}
      {activeTab === "products" && (
        <div>
          {/* Filter and Search Toolbar (Single Clean Responsive Grid) */}
          <div style={{ background: "#ffffff", padding: "16px 18px", borderRadius: "12px", border: "1px solid #e2e8f0", marginBottom: "16px", boxShadow: "0 1px 3px rgba(15,23,42,0.03)" }}>
            {/* Top Status Quick Pills + Reset */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", marginBottom: "12px" }}>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
                {[
                  { id: "ALL", label: "All Products" },
                  { id: "ACTIVE", label: "Active Only" },
                  { id: "ARCHIVED", label: "Archived / Inactive" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setStatusFilter(tab.id);
                      setPage(1);
                    }}
                    style={{
                      padding: "5px 13px",
                      borderRadius: "999px",
                      fontSize: "12px",
                      fontWeight: 700,
                      border: statusFilter === tab.id ? "1px solid #ec2226" : "1px solid #e2e8f0",
                      background: statusFilter === tab.id ? "#fef2f2" : "#f8fafc",
                      color: statusFilter === tab.id ? "#ec2226" : "#475569",
                      cursor: "pointer",
                      transition: "all 0.15s ease",
                    }}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {(search || categoryFilter !== "ALL" || woodFilter !== "ALL" || stockFilter !== "ALL" || statusFilter !== "ALL" || placementFilter !== "ALL") && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  style={{
                    padding: "5px 12px",
                    borderRadius: "6px",
                    border: "1px solid #cbd5e1",
                    background: "#ffffff",
                    color: "#334155",
                    fontSize: "12px",
                    fontWeight: 600,
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "5px",
                  }}
                >
                  <RotateCcw size={12} />
                  <span>Reset Filters</span>
                </button>
              )}
            </div>

            <form
              onSubmit={handleSearchSubmit}
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(165px, 1fr))",
                gap: "10px",
                alignItems: "center",
              }}
            >
              {/* Live Search Input */}
              <div style={{ position: "relative", gridColumn: "span 2" }}>
                <Search size={15} color="#94a3b8" style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }} />
                <input
                  type="text"
                  placeholder="Live search SKU, name or timber..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "9px 30px 9px 36px",
                    border: "1px solid #cbd5e1",
                    borderRadius: "8px",
                    fontSize: "13px",
                    boxSizing: "border-box",
                    outline: "none",
                    background: "#f8fafc",
                    color: "#0f172a",
                  }}
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    style={{ position: "absolute", right: "10px", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: "#64748b", cursor: "pointer", fontSize: "12px", fontWeight: 700 }}
                  >
                    ✕
                  </button>
                )}
              </div>

              {/* Category Filter */}
              <select
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value);
                  setPage(1);
                }}
                style={{ width: "100%", padding: "9px 12px", border: "1px solid #cbd5e1", borderRadius: "8px", fontSize: "13px", background: "#ffffff", outline: "none", color: "#0f172a" }}
              >
                <option value="ALL">All Categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.slug}>
                    {c.level === 3
                      ? `\u00A0\u00A0\u00A0\u00A0↳ ${c.name}`
                      : c.level === 2
                      ? `\u00A0\u00A0↳ ${c.name}`
                      : c.name}
                  </option>
                ))}
              </select>

              {/* Timber Filter */}
              <select
                value={woodFilter}
                onChange={(e) => {
                  setWoodFilter(e.target.value);
                  setPage(1);
                }}
                style={{ width: "100%", padding: "9px 12px", border: "1px solid #cbd5e1", borderRadius: "8px", fontSize: "13px", background: "#ffffff", outline: "none", color: "#0f172a" }}
              >
                <option value="ALL">All Timbers</option>
                {AUTHENTIC_WOODS.map((w) => (
                  <option key={w} value={w}>
                    {w}
                  </option>
                ))}
              </select>

              {/* Stock Filter */}
              <select
                value={stockFilter}
                onChange={(e) => {
                  setStockFilter(e.target.value);
                  setPage(1);
                }}
                style={{ width: "100%", padding: "9px 12px", border: "1px solid #cbd5e1", borderRadius: "8px", fontSize: "13px", background: "#ffffff", outline: "none", color: "#0f172a" }}
              >
                <option value="ALL">All Stock Levels</option>
                <option value="IN">In Stock (&gt;2)</option>
                <option value="LOW">Low Stock (1-2)</option>
                <option value="OUT">Out of Stock (0)</option>
              </select>

              {/* Storefront Placement Filter */}
              <select
                value={placementFilter}
                onChange={(e) => {
                  setPlacementFilter(e.target.value);
                  setPage(1);
                }}
                style={{
                  width: "100%",
                  padding: "9px 12px",
                  border: placementFilter !== "ALL" ? "1.5px solid #ec2226" : "1px solid #cbd5e1",
                  borderRadius: "8px",
                  fontSize: "13px",
                  background: placementFilter !== "ALL" ? "#fef2f2" : "#ffffff",
                  color: placementFilter !== "ALL" ? "#b91c1c" : "#0f172a",
                  fontWeight: placementFilter !== "ALL" ? 700 : 500,
                  outline: "none",
                }}
              >
                <option value="ALL">All Placements</option>
                <option value="OFFER">Flash Sale & Offers</option>
                <option value="NEW_ARRIVAL">Curated New Arrivals</option>
                <option value="SHOWROOM_CLASSIC">Showroom Classics</option>
              </select>
            </form>

            {/* Bulk Actions Bar if items selected */}
            {selectedIds.length > 0 && (
              <div style={{ marginTop: "12px", display: "flex", alignItems: "center", flexWrap: "wrap", gap: "10px", background: "#f8fafc", padding: "10px 14px", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
                <span style={{ fontSize: "12.5px", fontWeight: 700, color: "#0f172a" }}>
                  {selectedIds.length} product(s) selected:
                </span>
                <button
                  onClick={() => handleBulkAction("activate")}
                  disabled={bulkLoading}
                  style={{ padding: "5px 12px", background: "#10b981", color: "#fff", border: "none", borderRadius: "6px", fontSize: "12px", fontWeight: 700, cursor: "pointer" }}
                >
                  Activate
                </button>
                <button
                  onClick={() => handleBulkAction("deactivate")}
                  disabled={bulkLoading}
                  style={{ padding: "5px 12px", background: "#64748b", color: "#fff", border: "none", borderRadius: "6px", fontSize: "12px", fontWeight: 700, cursor: "pointer" }}
                >
                  Archive
                </button>
                <button
                  onClick={() => handleBulkAction("delete")}
                  disabled={bulkLoading}
                  style={{ padding: "5px 12px", background: "#ef4444", color: "#fff", border: "none", borderRadius: "6px", fontSize: "12px", fontWeight: 700, cursor: "pointer" }}
                >
                  Delete Selected
                </button>
              </div>
            )}
          </div>

          {/* Products Container (Table OR Grid Cards) */}
          <div style={{ background: "#ffffff", borderRadius: "12px", border: "1px solid #e2e8f0", overflow: "hidden", boxShadow: "0 1px 3px rgba(15,23,42,0.04)" }}>
            {loading ? (
              <div style={{ padding: "56px", textAlign: "center", color: "#64748b" }}>
                <div style={{ width: "34px", height: "34px", border: "3px solid #ec2226", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.9s linear infinite", margin: "0 auto 12px" }} />
                <div style={{ fontWeight: 600 }}>Loading furniture catalog...</div>
              </div>
            ) : error ? (
              <div style={{ padding: "36px", textAlign: "center", color: "#dc2626", fontWeight: 600 }}>
                Error: {error}
              </div>
            ) : products.length === 0 ? (
              <div style={{ padding: "56px", textAlign: "center", color: "#94a3b8" }}>
                <div style={{ fontWeight: 700, fontSize: "15px", color: "#475569", marginBottom: "6px" }}>No furniture pieces match your current filters</div>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  style={{ padding: "7px 14px", borderRadius: "7px", border: "1px solid #cbd5e1", background: "#ffffff", color: "#0f172a", fontSize: "12.5px", fontWeight: 600, cursor: "pointer", marginTop: "6px" }}
                >
                  Reset Filters
                </button>
              </div>
            ) : viewMode === "grid" ? (
              <div style={{ padding: "18px", display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(265px, 1fr))", gap: "16px", background: "#f8fafc" }}>
                {products.map((p) => {
                  const isLow = p.stockCount > 0 && p.stockCount <= 2;
                  const isOut = p.stockCount <= 0;
                  const price = Number(p.priceBDT ?? p.basePrice ?? 0);
                  const oldPrice = Number(p.oldPriceBDT || 0);
                  const pctOff = oldPrice > price ? Math.round(((oldPrice - price) / oldPrice) * 100) : 0;

                  return (
                    <div key={p.id} style={{ background: "#ffffff", borderRadius: "12px", border: "1px solid #e2e8f0", overflow: "hidden", display: "flex", flexDirection: "column", boxShadow: "0 1px 4px rgba(15,23,42,0.04)" }}>
                      <div style={{ position: "relative", aspectRatio: "4 / 3", background: "#f1f5f9" }}>
                        <img src={p.image} alt={p.name} loading="lazy" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                        <span style={{ position: "absolute", top: "10px", left: "10px", background: p.isActive ? "rgba(16,185,129,0.92)" : "rgba(100,116,139,0.92)", color: "#fff", fontSize: "10px", fontWeight: 800, padding: "3px 8px", borderRadius: "999px" }}>
                          {p.isActive ? "ACTIVE" : "ARCHIVED"}
                        </span>
                        {pctOff > 0 && (
                          <span style={{ position: "absolute", top: "10px", right: "10px", background: "#ec2226", color: "#fff", fontSize: "10.5px", fontWeight: 800, padding: "3px 8px", borderRadius: "999px" }}>
                            -{pctOff}% OFF
                          </span>
                        )}
                      </div>
                      <div style={{ padding: "14px", display: "flex", flexDirection: "column", gap: "8px", flexGrow: 1 }}>
                        <div>
                          <div style={{ fontSize: "14.5px", fontWeight: 800, color: "#0f172a", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }} title={p.name}>
                            {p.name}
                          </div>
                          <div style={{ fontSize: "11.5px", color: "#64748b", marginTop: "2px" }}>
                            <span style={{ fontFamily: "monospace", fontWeight: 600 }}>{p.sku}</span> • {p.category}
                          </div>
                        </div>

                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                          <div>
                            <span style={{ fontSize: "16px", fontWeight: 800, color: "#0f172a" }}>৳{price.toLocaleString()}</span>
                            {pctOff > 0 && (
                              <span style={{ fontSize: "11.5px", color: "#94a3b8", textDecoration: "line-through", marginLeft: "6px" }}>
                                ৳{oldPrice.toLocaleString()}
                              </span>
                            )}
                          </div>
                          <div style={{ display: "inline-flex", alignItems: "center", gap: "4px", background: isOut ? "#fef2f2" : isLow ? "#fef3c7" : "#ecfdf5", padding: "3px 6px", borderRadius: "999px" }}>
                            <button type="button" onClick={() => handleQuickStockAdjust(p, -1)} style={{ width: "20px", height: "20px", borderRadius: "50%", border: "none", background: "rgba(255,255,255,0.8)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }} title="Decrease stock">
                              <Minus size={11} />
                            </button>
                            <span style={{ fontSize: "11px", fontWeight: 800, color: isOut ? "#dc2626" : isLow ? "#b45309" : "#059669", minWidth: "38px", textAlign: "center" }}>
                              {p.stockCount} qty
                            </span>
                            <button type="button" onClick={() => handleQuickStockAdjust(p, 1)} style={{ width: "20px", height: "20px", borderRadius: "50%", border: "none", background: "rgba(255,255,255,0.8)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }} title="Increase stock">
                              <Plus size={11} />
                            </button>
                          </div>
                        </div>

                        <div style={{ display: "flex", gap: "5px", flexWrap: "nowrap" }}>
                          <button type="button" onClick={() => handleQuickTogglePlacement(p.id, "isOffer")} style={{ flex: 1, padding: "4px 6px", borderRadius: "6px", fontSize: "10.5px", fontWeight: 700, cursor: "pointer", border: p.isOffer ? "1px solid #ef4444" : "1px solid #e2e8f0", background: p.isOffer ? "#fee2e2" : "#f8fafc", color: p.isOffer ? "#b91c1c" : "#64748b" }}>
                            Offer
                          </button>
                          <button type="button" onClick={() => handleQuickTogglePlacement(p.id, "isNewArrival")} style={{ flex: 1, padding: "4px 6px", borderRadius: "6px", fontSize: "10.5px", fontWeight: 700, cursor: "pointer", border: p.isNewArrival ? "1px solid #10b981" : "1px solid #e2e8f0", background: p.isNewArrival ? "#d1fae5" : "#f8fafc", color: p.isNewArrival ? "#047857" : "#64748b" }}>
                            New
                          </button>
                          <button type="button" onClick={() => handleQuickTogglePlacement(p.id, "isShowroomClassic")} style={{ flex: 1, padding: "4px 6px", borderRadius: "6px", fontSize: "10.5px", fontWeight: 700, cursor: "pointer", border: p.isShowroomClassic ? "1px solid #8b5cf6" : "1px solid #e2e8f0", background: p.isShowroomClassic ? "#ede9fe" : "#f8fafc", color: p.isShowroomClassic ? "#6d28d9" : "#64748b" }}>
                            Classic
                          </button>
                        </div>

                        <div style={{ display: "flex", gap: "6px", marginTop: "auto", paddingTop: "8px", borderTop: "1px solid #f1f5f9" }}>
                          <button onClick={() => handlePreviewFromRow(p)} style={{ flex: 1, padding: "6px", background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: "6px", fontSize: "12px", fontWeight: 700, color: "#15803d", cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "4px" }}>
                            <Eye size={13} style={{ flexShrink: 0, width: "13px", height: "13px" }} /> View
                          </button>
                          <button onClick={() => handleOpenEditModal(p)} style={{ flex: 1, padding: "6px", background: "#eff6ff", border: "1px solid #bfdbfe", borderRadius: "6px", fontSize: "12px", fontWeight: 700, color: "#1d4ed8", cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "4px" }}>
                            <Edit3 size={13} style={{ flexShrink: 0, width: "13px", height: "13px" }} /> Edit
                          </button>
                          <button onClick={() => handleDeleteProduct(p.id, p.name, p.hasOrders)} style={{ padding: "6px 10px", background: "#fef2f2", border: "1px solid #fecaca", borderRadius: "6px", fontSize: "12px", fontWeight: 700, color: "#dc2626", cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "4px" }} title="Delete product">
                            <Trash2 size={13} style={{ flexShrink: 0, width: "13px", height: "13px" }} /> Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: "13px" }}>
                  <thead>
                    <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0", color: "#475569", fontWeight: 700, textTransform: "uppercase", fontSize: "11px", letterSpacing: "0.4px" }}>
                      <th style={{ padding: "13px 14px", width: "36px" }}>
                        <input
                          type="checkbox"
                          onChange={toggleSelectAll}
                          checked={selectedIds.length === products.length && products.length > 0}
                        />
                      </th>
                      <th style={{ padding: "12px 10px" }}>Product & SKU</th>
                      <th style={{ padding: "12px 10px" }}>Category & Timber</th>
                      <th style={{ padding: "12px 10px" }}>Price (BDT)</th>
                      <th style={{ padding: "12px 10px" }}>Factory Stock</th>
                      <th style={{ padding: "12px 10px" }}>Status & Showcase</th>
                      <th style={{ padding: "12px 14px", textAlign: "right", position: "sticky", right: 0, background: "#f8fafc", zIndex: 5, boxShadow: "-4px 0 10px rgba(15, 23, 42, 0.04)" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((p) => {
                      const isSelected = selectedIds.includes(p.id);
                      const isLow = p.stockCount > 0 && p.stockCount <= 2;
                      const isOut = p.stockCount <= 0;
                      const price = Number(p.priceBDT ?? p.basePrice ?? 0);
                      const oldPrice = Number(p.oldPriceBDT || 0);
                      const prodHasDiscount = Boolean(oldPrice && oldPrice > price);

                      return (
                        <tr key={p.id} style={{ borderBottom: "1px solid #f1f5f9", background: isSelected ? "#fef2f2" : "#ffffff", transition: "background 0.12s ease" }}>
                          <td style={{ padding: "11px 12px" }}>
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => toggleSelectProduct(p.id)}
                            />
                          </td>

                          {/* 1. Product Thumbnail + Name + SKU + Dimensions */}
                          <td style={{ padding: "10px 8px", minWidth: "185px" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: "9px" }}>
                              <img
                                src={p.image}
                                alt={p.name}
                                width="44"
                                height="44"
                                loading="lazy"
                                onClick={() => handleOpenEditModal(p)}
                                title="Click to edit product"
                                style={{ width: "44px", height: "44px", aspectRatio: "1 / 1", objectFit: "cover", borderRadius: "8px", border: "1px solid #e2e8f0", flexShrink: 0, cursor: "pointer" }}
                              />
                              <div style={{ minWidth: 0 }}>
                                <div style={{ fontWeight: 700, color: "#0f172a", fontSize: "13px", display: "flex", alignItems: "center", gap: "5px", flexWrap: "wrap" }}>
                                  <button
                                    type="button"
                                    onClick={() => handleOpenEditModal(p)}
                                    title="Click to edit product"
                                    style={{ background: "none", border: "none", padding: 0, font: "inherit", fontWeight: 700, color: "#0f172a", cursor: "pointer", textAlign: "left" }}
                                  >
                                    {p.name}
                                  </button>
                                  {p.badge && (
                                    <span style={{ background: "#0f172a", color: "#ffffff", fontSize: "9px", fontWeight: 800, padding: "1px 6px", borderRadius: "4px", textTransform: "uppercase" }}>
                                      {p.badge}
                                    </span>
                                  )}
                                  {prodHasDiscount && (
                                    <span style={{ background: "#fee2e2", color: "#dc2626", fontSize: "9.5px", fontWeight: 800, padding: "1px 6px", borderRadius: "4px" }}>
                                      -{Math.round(((oldPrice - price) / oldPrice) * 100)}%
                                    </span>
                                  )}
                                </div>
                                <div style={{ fontSize: "11px", color: "#64748b", marginTop: "3px", display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" }}>
                                  <span style={{ fontFamily: "monospace", background: "#f1f5f9", color: "#334155", padding: "1px 6px", borderRadius: "4px", fontWeight: 600 }}>
                                    {p.sku}
                                  </span>
                                  <span style={{ whiteSpace: "nowrap" }}>{p.dimensions}</span>
                                </div>
                              </div>
                            </div>
                          </td>

                          {/* 2. Category + Timber Pill */}
                          <td style={{ padding: "10px 8px", minWidth: "135px" }}>
                            <div style={{ fontWeight: 700, color: "#1e293b", fontSize: "12px", whiteSpace: "nowrap" }}>
                              {p.category}
                            </div>
                            {p.categoryPath && (
                              <div
                                title={p.categoryPath}
                                style={{ fontSize: "10.5px", color: "#64748b", marginTop: "2px", maxWidth: "145px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}
                              >
                                {p.categoryPath}
                              </div>
                            )}
                            <span style={{ display: "inline-block", marginTop: "4px", background: "#f1f5f9", padding: "2px 7px", borderRadius: "5px", fontSize: "10.5px", fontWeight: 600, color: "#334155", whiteSpace: "nowrap" }}>
                              {p.woodType}
                            </span>
                          </td>

                          {/* 3. Price (BDT) */}
                          <td style={{ padding: "10px 8px", whiteSpace: "nowrap" }}>
                            <div style={{ fontWeight: 800, color: "#0f172a", fontSize: "14px" }}>
                              ৳{price.toLocaleString()}
                            </div>
                            {prodHasDiscount ? (
                              <div style={{ fontSize: "11px", color: "#94a3b8", textDecoration: "line-through", marginTop: "2px" }}>
                                ৳{oldPrice.toLocaleString()}
                              </div>
                            ) : (
                              <div style={{ fontSize: "10.5px", color: "#64748b", marginTop: "2px" }}>
                                Regular Price
                              </div>
                            )}
                            {!prodHasDiscount && p.couponCode && (
                              <span style={{ display: "inline-block", marginTop: "3px", background: "#fef3c7", color: "#92400e", fontSize: "9.5px", fontWeight: 800, padding: "1px 6px", borderRadius: "4px" }}>
                                {p.couponCode}
                              </span>
                            )}
                          </td>

                          {/* 4. Interactive Factory Stock Stepper */}
                          <td style={{ padding: "12px 12px", whiteSpace: "nowrap" }}>
                            <div
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "6px",
                                background: isOut ? "#fef2f2" : isLow ? "#fef3c7" : "#ecfdf5",
                                border: `1px solid ${isOut ? "#fecaca" : isLow ? "#fde68a" : "#bbf7d0"}`,
                                padding: "4px 6px",
                                borderRadius: "999px",
                              }}
                            >
                              <button
                                type="button"
                                onClick={() => handleQuickStockAdjust(p, -1)}
                                title="Decrease stock by 1"
                                style={{ width: "20px", height: "20px", borderRadius: "50%", border: "none", background: "#ffffff", color: "#334155", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 1px 2px rgba(0,0,0,0.08)" }}
                              >
                                <Minus size={11} />
                              </button>
                              <span style={{ fontSize: "11.5px", fontWeight: 800, color: isOut ? "#dc2626" : isLow ? "#b45309" : "#047857", minWidth: "46px", textAlign: "center" }}>
                                {p.stockCount} qty
                              </span>
                              <button
                                type="button"
                                onClick={() => handleQuickStockAdjust(p, 1)}
                                title="Increase stock by 1"
                                style={{ width: "20px", height: "20px", borderRadius: "50%", border: "none", background: "#ffffff", color: "#334155", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 1px 2px rgba(0,0,0,0.08)" }}
                              >
                                <Plus size={11} />
                              </button>
                            </div>
                          </td>

                          {/* 5. Status + Single-Row Showcase Toggles */}
                          <td style={{ padding: "10px 8px", whiteSpace: "nowrap" }}>
                            <div style={{ marginBottom: "5px" }}>
                              <span style={{ fontSize: "11.5px", fontWeight: 700, color: p.isActive ? "#059669" : "#94a3b8" }}>
                                {p.isActive ? "● Active" : "○ Inactive"}
                              </span>
                            </div>
                            <div style={{ display: "inline-flex", gap: "4px", flexWrap: "nowrap" }}>
                              <button
                                type="button"
                                onClick={() => handleQuickTogglePlacement(p.id, "isOffer")}
                                title={p.isOffer ? "Remove from Offers" : "Add to Offers"}
                                style={{
                                  padding: "3px 6px",
                                  borderRadius: "6px",
                                  fontSize: "10.5px",
                                  fontWeight: 700,
                                  cursor: "pointer",
                                  border: p.isOffer ? "1px solid #ef4444" : "1px dashed #cbd5e1",
                                  background: p.isOffer ? "#fee2e2" : "#f8fafc",
                                  color: p.isOffer ? "#b91c1c" : "#64748b",
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: "3px",
                                }}
                              >
                                <Flame size={11} style={{ flexShrink: 0, width: "11px", height: "11px" }} />
                                <span>Offer</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleQuickTogglePlacement(p.id, "isNewArrival")}
                                title={p.isNewArrival ? "Remove from New Arrivals" : "Add to New Arrivals"}
                                style={{
                                  padding: "3px 6px",
                                  borderRadius: "6px",
                                  fontSize: "10.5px",
                                  fontWeight: 700,
                                  cursor: "pointer",
                                  border: p.isNewArrival ? "1px solid #10b981" : "1px dashed #cbd5e1",
                                  background: p.isNewArrival ? "#d1fae5" : "#f8fafc",
                                  color: p.isNewArrival ? "#047857" : "#64748b",
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: "3px",
                                }}
                              >
                                <Sparkles size={11} style={{ flexShrink: 0, width: "11px", height: "11px" }} />
                                <span>New</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleQuickTogglePlacement(p.id, "isShowroomClassic")}
                                title={p.isShowroomClassic ? "Remove from Showroom Classics" : "Add to Showroom Classics"}
                                style={{
                                  padding: "3px 6px",
                                  borderRadius: "6px",
                                  fontSize: "10.5px",
                                  fontWeight: 700,
                                  cursor: "pointer",
                                  border: p.isShowroomClassic ? "1px solid #8b5cf6" : "1px dashed #cbd5e1",
                                  background: p.isShowroomClassic ? "#ede9fe" : "#f8fafc",
                                  color: p.isShowroomClassic ? "#6d28d9" : "#64748b",
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: "3px",
                                }}
                              >
                                <Landmark size={11} style={{ flexShrink: 0, width: "11px", height: "11px" }} />
                                <span>Classic</span>
                              </button>
                            </div>
                          </td>

                          {/* 6. Crisp Sticky Single-Row Action Buttons (Always visible with clear labels & icons) */}
                          <td
                            style={{
                              padding: "10px 12px",
                              textAlign: "right",
                              whiteSpace: "nowrap",
                              position: "sticky",
                              right: 0,
                              background: isSelected ? "#fef2f2" : "#ffffff",
                              zIndex: 2,
                              boxShadow: "-4px 0 10px rgba(15, 23, 42, 0.04)",
                            }}
                          >
                            <div style={{ display: "inline-flex", justifyContent: "flex-end", alignItems: "center", gap: "5px", flexWrap: "nowrap" }}>
                              <button
                                onClick={() => handleOpenEditModal(p)}
                                title="Edit this product"
                                style={{
                                  padding: "5px 9px",
                                  background: "#eff6ff",
                                  border: "1px solid #bfdbfe",
                                  borderRadius: "6px",
                                  fontSize: "12px",
                                  cursor: "pointer",
                                  color: "#1d4ed8",
                                  fontWeight: 700,
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: "4px",
                                }}
                              >
                                <Edit3 size={13} style={{ flexShrink: 0, width: "13px", height: "13px" }} />
                                <span>Edit</span>
                              </button>
                              <button
                                onClick={() => handlePreviewFromRow(p)}
                                style={{
                                  padding: "5px 9px",
                                  background: "#f0fdf4",
                                  border: "1px solid #bbf7d0",
                                  borderRadius: "6px",
                                  fontSize: "12px",
                                  cursor: "pointer",
                                  color: "#15803d",
                                  fontWeight: 700,
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: "4px",
                                }}
                                title="Preview product on storefront"
                              >
                                <Eye size={13} style={{ flexShrink: 0, width: "13px", height: "13px" }} />
                                <span>Preview</span>
                              </button>
                              {!p.isActive && (
                                <button
                                  onClick={() => handleRestoreProduct(p.id, p.name)}
                                  style={{ padding: "5px 9px", background: "#ecfdf5", border: "1px solid #a7f3d0", borderRadius: "6px", fontSize: "12px", cursor: "pointer", color: "#059669", fontWeight: 700 }}
                                  title="Restore to Active Storefront"
                                >
                                  Restore
                                </button>
                              )}
                              <button
                                onClick={() => handleDeleteProduct(p.id, p.name, p.hasOrders)}
                                title={p.hasOrders ? "Archive product (has orders)" : "Delete product"}
                                style={{
                                  padding: "5px 9px",
                                  background: "#fef2f2",
                                  border: "1px solid #fecaca",
                                  borderRadius: "6px",
                                  fontSize: "12px",
                                  cursor: "pointer",
                                  color: "#dc2626",
                                  fontWeight: 700,
                                  display: "inline-flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  gap: "4px",
                                }}
                              >
                                <Trash2 size={13} style={{ flexShrink: 0, width: "13px", height: "13px" }} />
                                <span>Delete</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

        {/* Pagination Strip */}
        <div style={{ padding: "14px 20px", borderTop: "1px solid #e2e8f0", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px", background: "#f8fafc" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <span style={{ fontSize: "12px", color: "#64748b" }}>
              Showing <strong>{products.length > 0 ? (page - 1) * limit + 1 : 0}</strong> - <strong>{Math.min(page * limit, totalCount)}</strong> of <strong>{totalCount}</strong> products
            </span>
            <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12px", color: "#64748b" }}>
              <span>Per page:</span>
              <select
                value={limit}
                onChange={(e) => {
                  setLimit(Number(e.target.value));
                  setPage(1);
                }}
                style={{ padding: "2px 8px", borderRadius: "4px", border: "1px solid #cbd5e1", fontSize: "12px", background: "#fff" }}
              >
                <option value={12}>12</option>
                <option value={24}>24</option>
                <option value={48}>48</option>
                <option value={100}>100</option>
              </select>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
            <button
              onClick={() => setPage(1)}
              disabled={page <= 1}
              style={{ padding: "4px 8px", border: "1px solid #cbd5e1", borderRadius: "4px", background: "#fff", cursor: page <= 1 ? "not-allowed" : "pointer", fontSize: "12px", opacity: page <= 1 ? 0.5 : 1 }}
              title="First Page"
            >
              «
            </button>
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              style={{ padding: "4px 10px", border: "1px solid #cbd5e1", borderRadius: "4px", background: "#fff", cursor: page <= 1 ? "not-allowed" : "pointer", fontSize: "12px", opacity: page <= 1 ? 0.5 : 1 }}
            >
              Previous
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter((pNum) => pNum === 1 || pNum === totalPages || Math.abs(pNum - page) <= 2)
              .map((pNum, idx, arr) => {
                const prev = arr[idx - 1];
                const showEllipsis = prev && pNum - prev > 1;
                return (
                  <React.Fragment key={pNum}>
                    {showEllipsis && <span style={{ padding: "0 4px", color: "#94a3b8" }}>...</span>}
                    <button
                      onClick={() => setPage(pNum)}
                      style={{
                        padding: "4px 10px",
                        borderRadius: "4px",
                        fontSize: "12px",
                        fontWeight: page === pNum ? 700 : 500,
                        border: page === pNum ? "1px solid #0f172a" : "1px solid #cbd5e1",
                        background: page === pNum ? "#0f172a" : "#fff",
                        color: page === pNum ? "#fff" : "#334155",
                        cursor: "pointer",
                      }}
                    >
                      {pNum}
                    </button>
                  </React.Fragment>
                );
              })}

            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              style={{ padding: "4px 10px", border: "1px solid #cbd5e1", borderRadius: "4px", background: "#fff", cursor: page >= totalPages ? "not-allowed" : "pointer", fontSize: "12px", opacity: page >= totalPages ? 0.5 : 1 }}
            >
              Next
            </button>
            <button
              onClick={() => setPage(totalPages)}
              disabled={page >= totalPages}
              style={{ padding: "4px 8px", border: "1px solid #cbd5e1", borderRadius: "4px", background: "#fff", cursor: page >= totalPages ? "not-allowed" : "pointer", fontSize: "12px", opacity: page >= totalPages ? 0.5 : 1 }}
              title="Last Page"
            >
              »
            </button>
          </div>
        </div>
      </div>
      </div>
      )}

      {/* CREATE / EDIT PRODUCT STUDIO MODAL */}
      {isModalOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.72)",
            backdropFilter: "blur(4px)",
            zIndex: 1200,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "16px",
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsModalOpen(false);
          }}
        >
          <div
            style={{
              background: "#ffffff",
              width: "100%",
              maxWidth: "900px",
              maxHeight: "90vh",
              borderRadius: "16px",
              display: "flex",
              flexDirection: "column",
              boxShadow: "0 25px 60px -12px rgba(15, 23, 42, 0.45)",
              border: "1px solid #e2e8f0",
              overflow: "hidden",
            }}
          >
            {/* Modal Pinned Top Header */}
            <div
              style={{
                padding: "16px 24px",
                borderBottom: "1px solid #e2e8f0",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                background: "#ffffff",
                flexShrink: 0,
                gap: "12px",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                <div style={{ width: "34px", height: "34px", borderRadius: "9px", background: "#fef2f2", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Package size={18} color="#ec2226" />
                </div>
                <div>
                  <h2 style={{ fontSize: "17px", fontWeight: 800, margin: 0, color: "#0f172a" }}>
                    {editingProduct ? `Edit: ${editingProduct.name}` : "Create New Furniture Piece"}
                  </h2>
                  <div style={{ fontSize: "11.5px", color: "#64748b", display: "flex", alignItems: "center", gap: "8px", marginTop: "1px" }}>
                    <span>SKU: <strong style={{ fontFamily: "monospace", color: "#334155" }}>{formData.sku || "AUTO"}</strong></span>
                    <span>•</span>
                    <span>Price: <strong style={{ color: "#0f172a" }}>৳{Number(formData.basePrice || formData.regularPrice || 0).toLocaleString()}</strong></span>
                  </div>
                </div>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <button
                  type="button"
                  onClick={handlePreviewFromModal}
                  style={{
                    padding: "7px 12px",
                    background: "#f0fdf4",
                    border: "1px solid #bbf7d0",
                    borderRadius: "8px",
                    fontSize: "12px",
                    fontWeight: 700,
                    color: "#15803d",
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                  }}
                >
                  <Eye size={14} />
                  <span>Preview</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  aria-label="Close modal"
                  style={{
                    background: "#f1f5f9",
                    border: "1px solid #e2e8f0",
                    width: "34px",
                    height: "34px",
                    borderRadius: "8px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                    color: "#475569",
                  }}
                >
                  <X size={17} />
                </button>
              </div>
            </div>

            {/* 4-Tab Studio Navigation Strip */}
            <div
              style={{
                display: "flex",
                gap: "4px",
                padding: "10px 24px",
                background: "#f8fafc",
                borderBottom: "1px solid #e2e8f0",
                overflowX: "auto",
                flexShrink: 0,
              }}
            >
              {[
                { id: "basic", label: "1. Basic Info & Specs", Icon: SlidersHorizontal },
                { id: "pricing", label: "2. Pricing & Coupons", Icon: DollarSign },
                { id: "media", label: "3. Images & Badges", Icon: ImageIcon },
                { id: "visibility", label: "4. Showcase & Publish", Icon: Layers },
              ].map(({ id, label, Icon }) => {
                const isActive = modalTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setModalTab(id)}
                    style={{
                      padding: "8px 14px",
                      borderRadius: "8px",
                      border: isActive ? "1px solid #cbd5e1" : "1px solid transparent",
                      background: isActive ? "#ffffff" : "transparent",
                      color: isActive ? "#0f172a" : "#64748b",
                      fontSize: "12.5px",
                      fontWeight: isActive ? 700 : 600,
                      cursor: "pointer",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "7px",
                      whiteSpace: "nowrap",
                      boxShadow: isActive ? "0 1px 3px rgba(15,23,42,0.08)" : "none",
                    }}
                  >
                    <Icon size={14} color={isActive ? "#ec2226" : "#64748b"} />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>

            {modalError && (
              <div style={{ margin: "12px 24px 0", padding: "10px 14px", background: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c", borderRadius: "8px", fontSize: "13px", fontWeight: 600, flexShrink: 0 }}>
                {modalError}
              </div>
            )}

            <form
              onSubmit={handleSaveProduct}
              noValidate
              style={{
                display: "flex",
                flexDirection: "column",
                flex: "1 1 auto",
                overflow: "hidden",
                margin: 0,
              }}
            >
              {/* Scrollable Form Body */}
              <div style={{ padding: "20px 24px", overflowY: "auto", flex: "1 1 auto" }}>

                {/* ====================================================== */}
                {/* TAB 1: BASIC INFO, CATEGORY & CRAFTSMANSHIP SPECS      */}
                {/* ====================================================== */}
                {modalTab === "basic" && (
                  <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
                    {/* Identity & Stock Row */}
                    <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr", gap: "14px", alignItems: "end" }}>
                      <div>
                        <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#334155", marginBottom: "5px" }}>
                          Product Name *
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. Woodora Luxury Mahogany Bed"
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          style={{ width: "100%", padding: "9px 12px", border: "1px solid #cbd5e1", borderRadius: "8px", fontSize: "13px", boxSizing: "border-box", outline: "none" }}
                        />
                      </div>
                      <div>
                        <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#334155", marginBottom: "5px" }}>
                          SKU Code *
                        </label>
                        <input
                          type="text"
                          value={formData.sku}
                          onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                          style={{ width: "100%", padding: "9px 12px", border: "1px solid #cbd5e1", borderRadius: "8px", fontSize: "13px", fontFamily: "monospace", boxSizing: "border-box", outline: "none" }}
                        />
                      </div>
                      <div>
                        <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#334155", marginBottom: "5px" }}>
                          {editingProduct ? "Stock Qty" : "Initial Stock"}
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={editingProduct ? formData.stockCount : formData.initialStock}
                          onChange={(e) =>
                            editingProduct
                              ? setFormData({ ...formData, stockCount: e.target.value })
                              : setFormData({ ...formData, initialStock: e.target.value })
                          }
                          style={{ width: "100%", padding: "9px 12px", border: "1px solid #cbd5e1", borderRadius: "8px", fontSize: "13px", fontWeight: 700, boxSizing: "border-box", outline: "none" }}
                        />
                      </div>
                    </div>

                    {/* 3-Tier Category Selection (Perfectly Aligned Row) */}
                    <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "14px 16px" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px", flexWrap: "wrap", gap: "8px" }}>
                        <span style={{ fontSize: "12.5px", fontWeight: 800, color: "#0f172a" }}>Category Placement</span>
                        <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "11.5px", color: "#475569" }}>
                          <span style={{ fontWeight: 700, color: "#1d4ed8", background: "#dbeafe", padding: "2px 8px", borderRadius: "4px" }}>
                            {selectedParentObj?.name || "Parent"}
                          </span>
                          <ChevronRight size={12} color="#94a3b8" />
                          <span style={{ fontWeight: 700, color: selectedSubObj ? "#047857" : "#64748b", background: selectedSubObj ? "#d1fae5" : "#e2e8f0", padding: "2px 8px", borderRadius: "4px" }}>
                            {selectedSubObj ? selectedSubObj.name : "None"}
                          </span>
                          {selectedChildObj && (
                            <>
                              <ChevronRight size={12} color="#94a3b8" />
                              <span style={{ fontWeight: 700, color: "#92400e", background: "#fef3c7", padding: "2px 8px", borderRadius: "4px" }}>
                                {selectedChildObj.name}
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "12px", alignItems: "end" }}>
                        <div>
                          <label style={{ display: "block", fontSize: "11.5px", fontWeight: 700, color: "#334155", marginBottom: "4px", whiteSpace: "nowrap" }}>
                            1. Parent Category *
                          </label>
                          <select
                            value={formData.parentCategoryId || ""}
                            onChange={(e) => handleParentCategoryChange(e.target.value)}
                            style={{ width: "100%", padding: "9px 10px", border: "1.5px solid #2563eb", borderRadius: "7px", fontSize: "13px", fontWeight: 600, color: "#1e3a8a", background: "#eff6ff", boxSizing: "border-box", outline: "none" }}
                          >
                            {parentCategories.map((c) => (
                              <option key={c.id} value={c.id}>{c.name}</option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label style={{ display: "block", fontSize: "11.5px", fontWeight: 700, color: "#334155", marginBottom: "4px", whiteSpace: "nowrap" }}>
                            2. Subcategory *
                          </label>
                          <select
                            value={formData.subCategoryId || ""}
                            onChange={(e) => handleSubCategoryChange(e.target.value)}
                            disabled={currentSubcategories.length === 0}
                            style={{
                              width: "100%",
                              padding: "9px 10px",
                              border: currentSubcategories.length === 0 ? "1px solid #cbd5e1" : "1.5px solid #059669",
                              borderRadius: "7px",
                              fontSize: "13px",
                              fontWeight: 600,
                              color: currentSubcategories.length === 0 ? "#94a3b8" : "#065f46",
                              background: currentSubcategories.length === 0 ? "#f1f5f9" : "#ecfdf5",
                              boxSizing: "border-box",
                              outline: "none",
                            }}
                          >
                            {currentSubcategories.length > 0 ? (
                              currentSubcategories.map((sc) => (
                                <option key={sc.id} value={sc.id}>{sc.name}</option>
                              ))
                            ) : (
                              <option value="">No subcategories</option>
                            )}
                          </select>
                        </div>

                        <div>
                          <label style={{ display: "block", fontSize: "11.5px", fontWeight: 700, color: "#334155", marginBottom: "4px", whiteSpace: "nowrap" }}>
                            3. Child Category
                          </label>
                          <select
                            value={formData.childCategoryId || ""}
                            onChange={(e) => handleChildCategoryChange(e.target.value)}
                            disabled={currentChildCategories.length === 0}
                            style={{
                              width: "100%",
                              padding: "9px 10px",
                              border: currentChildCategories.length === 0 ? "1px solid #cbd5e1" : "1.5px solid #d97706",
                              borderRadius: "7px",
                              fontSize: "13px",
                              fontWeight: 600,
                              color: currentChildCategories.length === 0 ? "#94a3b8" : "#92400e",
                              background: currentChildCategories.length === 0 ? "#f1f5f9" : "#fffbeb",
                              boxSizing: "border-box",
                              outline: "none",
                            }}
                          >
                            {currentChildCategories.length > 0 ? (
                              <>
                                <option value="">All {selectedSubObj?.name || "Items"}</option>
                                {currentChildCategories.map((ch) => (
                                  <option key={ch.id} value={ch.id}>{ch.name}</option>
                                ))}
                              </>
                            ) : (
                              <option value="">No sub-types</option>
                            )}
                          </select>
                        </div>
                      </div>
                    </div>

                    {/* Craftsmanship & Materials Specs (100% Free-Typing Form + Quick Auto-Fill) */}
                    <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "14px 16px" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px", marginBottom: "12px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                          <span style={{ fontSize: "12.5px", fontWeight: 800, color: "#0f172a" }}>Craftsmanship & Materials Specs</span>
                          <span style={{ fontSize: "10.5px", fontWeight: 700, color: "#2563eb", background: "#dbeafe", padding: "2px 8px", borderRadius: "5px" }}>
                            Synced to Product Page
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setFormData((prev) => ({
                              ...prev,
                              primaryMaterial: prev.primaryMaterial || "Seasoned Mahogany",
                              finishType: prev.finishType || "High-Gloss Italian PU",
                              dimensions: prev.dimensions || "6.5 ft x 6.0 ft (King Size)",
                              hardware: prev.hardware || "Hydraulic Soft-Closing German Fittings",
                              seasoningMethod:
                                prev.seasoningMethod || "Chemical vacuum-pressure impregnation + Kiln dried (10% moisture)",
                              description:
                                prev.description || "Handcrafted masterwork seasoned with chemical pressure vacuum autoclave.",
                            }))
                          }
                          style={{
                            padding: "4px 10px",
                            fontSize: "11px",
                            fontWeight: 700,
                            borderRadius: "6px",
                            border: "1px solid #cbd5e1",
                            background: "#ffffff",
                            color: "#334155",
                            cursor: "pointer",
                          }}
                        >
                          ⚡ Auto-Fill Default Specs
                        </button>
                      </div>

                      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "12px", alignItems: "end", marginBottom: "12px" }}>
                        <div>
                          <label style={{ display: "block", fontSize: "11.5px", fontWeight: 700, color: "#334155", marginBottom: "4px", whiteSpace: "nowrap" }}>
                            Primary Timber *
                          </label>
                          <input
                            type="text"
                            list="kinglet-timber-suggestions"
                            value={formData.primaryMaterial}
                            onChange={(e) => setFormData({ ...formData, primaryMaterial: e.target.value })}
                            placeholder="e.g. Seasoned Mahogany / Segun"
                            style={{ width: "100%", padding: "9px 10px", border: "1px solid #cbd5e1", borderRadius: "7px", fontSize: "13px", background: "#fff", boxSizing: "border-box", outline: "none" }}
                          />
                          <datalist id="kinglet-timber-suggestions">
                            {AUTHENTIC_WOODS.map((w) => (
                              <option key={w} value={w} />
                            ))}
                            <option value="Chittagong Teak (Segun)" />
                            <option value="Burma Teak (বার্মা সেগুন)" />
                          </datalist>
                        </div>

                        <div>
                          <label style={{ display: "block", fontSize: "11.5px", fontWeight: 700, color: "#334155", marginBottom: "4px", whiteSpace: "nowrap" }}>
                            Finish Type *
                          </label>
                          <input
                            type="text"
                            list="kinglet-finish-suggestions"
                            value={formData.finishType}
                            onChange={(e) => setFormData({ ...formData, finishType: e.target.value })}
                            placeholder="e.g. High-Gloss Italian PU"
                            style={{ width: "100%", padding: "9px 10px", border: "1px solid #cbd5e1", borderRadius: "7px", fontSize: "13px", background: "#fff", boxSizing: "border-box", outline: "none" }}
                          />
                          <datalist id="kinglet-finish-suggestions">
                            <option value="High-Gloss Italian PU" />
                            <option value="Natural Matte Polish" />
                            <option value="Satin Smooth Lacquer" />
                            <option value="Hand-Rubbed Teak Lacquer" />
                          </datalist>
                        </div>

                        <div>
                          <label style={{ display: "block", fontSize: "11.5px", fontWeight: 700, color: "#334155", marginBottom: "4px", whiteSpace: "nowrap" }}>
                            Dimensions (L × W × H) *
                          </label>
                          <input
                            type="text"
                            list="kinglet-dimension-suggestions"
                            value={formData.dimensions}
                            onChange={(e) => setFormData({ ...formData, dimensions: e.target.value })}
                            placeholder="e.g. 6.5 ft x 6.0 ft (King Size)"
                            style={{ width: "100%", padding: "9px 10px", border: "1px solid #cbd5e1", borderRadius: "7px", fontSize: "13px", background: "#fff", boxSizing: "border-box", outline: "none" }}
                          />
                          <datalist id="kinglet-dimension-suggestions">
                            <option value="6.5 ft x 6.0 ft (King Size)" />
                            <option value="6.5 ft x 5.0 ft (Queen Size)" />
                            <option value="Standard Sofa (3+2+1)" />
                            <option value="6 Seater (6.0 ft x 3.5 ft)" />
                          </datalist>
                        </div>
                      </div>

                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", alignItems: "end" }}>
                        <div>
                          <label style={{ display: "block", fontSize: "11.5px", fontWeight: 700, color: "#334155", marginBottom: "4px", whiteSpace: "nowrap" }}>
                            Hardware & Fittings
                          </label>
                          <input
                            type="text"
                            list="kinglet-hardware-suggestions"
                            value={formData.hardware}
                            onChange={(e) => setFormData({ ...formData, hardware: e.target.value })}
                            placeholder="e.g. Hydraulic Soft-Closing German Fittings"
                            style={{ width: "100%", padding: "9px 10px", border: "1px solid #cbd5e1", borderRadius: "7px", fontSize: "13px", background: "#fff", boxSizing: "border-box", outline: "none" }}
                          />
                          <datalist id="kinglet-hardware-suggestions">
                            <option value="Hydraulic Soft-Closing German Fittings" />
                            <option value="Heavy-Duty Brass Hinges & Locks" />
                            <option value="Stainless Steel Ball-Bearing Channels" />
                          </datalist>
                        </div>

                        <div>
                          <label style={{ display: "block", fontSize: "11.5px", fontWeight: 700, color: "#334155", marginBottom: "4px", whiteSpace: "nowrap" }}>
                            Seasoning & Treatment
                          </label>
                          <input
                            type="text"
                            list="kinglet-seasoning-suggestions"
                            value={formData.seasoningMethod}
                            onChange={(e) => setFormData({ ...formData, seasoningMethod: e.target.value })}
                            placeholder="e.g. Chemical vacuum-pressure + Kiln dried"
                            style={{ width: "100%", padding: "9px 10px", border: "1px solid #cbd5e1", borderRadius: "7px", fontSize: "13px", background: "#fff", boxSizing: "border-box", outline: "none" }}
                          />
                          <datalist id="kinglet-seasoning-suggestions">
                            <option value="Chemical vacuum-pressure impregnation + Kiln dried (10% moisture)" />
                            <option value="Kiln Dried & Anti-Termite Treated" />
                          </datalist>
                        </div>
                      </div>
                    </div>

                    {/* Description */}
                    <div>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#334155", marginBottom: "5px" }}>
                        Craftsmanship Description *
                      </label>
                      <textarea
                        rows="3"
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        placeholder="Describe timber quality, artisan joinery, warranty & delivery..."
                        style={{ width: "100%", padding: "10px 12px", border: "1px solid #cbd5e1", borderRadius: "8px", fontSize: "13px", boxSizing: "border-box", outline: "none", resize: "vertical" }}
                      />
                    </div>
                  </div>
                )}

                {/* ====================================================== */}
                {/* TAB 2: PRICING, DISCOUNT STRATEGY & COUPONS            */}
                {/* ====================================================== */}
                {modalTab === "pricing" && (
                  <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                    <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "16px 18px" }}>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", alignItems: "end", marginBottom: "14px" }}>
                        <div>
                          <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#334155", marginBottom: "5px" }}>
                            Regular / Fixed Price (BDT ৳) *
                          </label>
                          <input
                            type="number"
                            min="1"
                            value={formData.regularPrice || ""}
                            onChange={(e) => handleRegularPriceChange(e.target.value)}
                            placeholder="e.g. 35000"
                            style={{ width: "100%", padding: "10px 12px", border: "1.5px solid #cbd5e1", borderRadius: "8px", fontSize: "15px", fontWeight: 800, color: "#0f172a", boxSizing: "border-box", outline: "none", background: "#fff" }}
                          />
                        </div>

                        <div>
                          <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#334155", marginBottom: "5px" }}>
                            Pricing Strategy
                          </label>
                          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "8px" }}>
                            {[
                              { id: "NONE", label: "Fixed Price", activeColor: "#047857", activeBg: "#ecfdf5", activeBorder: "#10b981" },
                              { id: "PERCENT", label: "% Discount", activeColor: "#b91c1c", activeBg: "#fef2f2", activeBorder: "#ef4444" },
                              { id: "CUSTOM", label: "Custom Price", activeColor: "#6d28d9", activeBg: "#f5f3ff", activeBorder: "#8b5cf6" },
                            ].map((opt) => {
                              const active = formData.discountMode === opt.id;
                              return (
                                <button
                                  key={opt.id}
                                  type="button"
                                  onClick={() => handleSetDiscountMode(opt.id)}
                                  style={{
                                    padding: "10px 8px",
                                    fontSize: "12px",
                                    fontWeight: 700,
                                    borderRadius: "8px",
                                    cursor: "pointer",
                                    border: active ? `1.5px solid ${opt.activeBorder}` : "1px solid #cbd5e1",
                                    background: active ? opt.activeBg : "#ffffff",
                                    color: active ? opt.activeColor : "#475569",
                                  }}
                                >
                                  {opt.label}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      {formData.discountMode === "NONE" && (
                        <div style={{ background: formData.couponCode ? "#fffbeb" : "#ecfdf5", border: `1px solid ${formData.couponCode ? "#fde68a" : "#a7f3d0"}`, borderRadius: "8px", padding: "12px 14px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px" }}>
                          <div style={{ fontSize: "12.5px", color: formData.couponCode ? "#92400e" : "#065f46" }}>
                            <strong>Fixed Regular Price:</strong> ৳{Number(formData.regularPrice || 0).toLocaleString()} (No strikethrough shown).
                            {formData.couponCode && <span> Eligible for coupon <strong>{formData.couponCode}</strong>.</span>}
                          </div>
                          <span style={{ fontSize: "11px", fontWeight: 800, background: formData.couponCode ? "#f59e0b" : "#10b981", color: "#fff", padding: "3px 10px", borderRadius: "999px", whiteSpace: "nowrap" }}>
                            {formData.couponCode ? "FIXED + COUPON" : "FIXED PRICE"}
                          </span>
                        </div>
                      )}

                      {formData.discountMode === "PERCENT" && (
                        <div style={{ background: "#fff1f2", border: "1px solid #fecaca", borderRadius: "8px", padding: "14px" }}>
                          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "10px", flexWrap: "wrap", gap: "8px" }}>
                            <label style={{ fontSize: "12px", fontWeight: 700, color: "#991b1b" }}>Discount Percentage:</label>
                            <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                              {[5, 10, 12, 15, 17, 20, 25].map((pct) => (
                                <button
                                  key={pct}
                                  type="button"
                                  onClick={() => handleSetDiscountPercent(pct)}
                                  style={{
                                    padding: "4px 10px",
                                    borderRadius: "6px",
                                    fontSize: "11px",
                                    fontWeight: 700,
                                    cursor: "pointer",
                                    border: Number(formData.discountPercent) === pct ? "1.5px solid #ef4444" : "1px solid #fca5a5",
                                    background: Number(formData.discountPercent) === pct ? "#ef4444" : "#ffffff",
                                    color: Number(formData.discountPercent) === pct ? "#ffffff" : "#b91c1c",
                                  }}
                                >
                                  {pct}%
                                </button>
                              ))}
                            </div>
                          </div>

                          <div style={{ display: "grid", gridTemplateColumns: "120px 1fr", gap: "14px", alignItems: "center" }}>
                            <div style={{ position: "relative" }}>
                              <input
                                type="number"
                                min="1"
                                max="90"
                                value={formData.discountPercent || ""}
                                onChange={(e) => handleSetDiscountPercent(e.target.value)}
                                style={{ width: "100%", padding: "8px 26px 8px 10px", border: "1.5px solid #ef4444", borderRadius: "7px", fontSize: "14px", fontWeight: 800, color: "#991b1b", boxSizing: "border-box" }}
                              />
                              <span style={{ position: "absolute", right: "10px", top: "50%", transform: "translateY(-50%)", fontSize: "13px", fontWeight: 800, color: "#ef4444" }}>%</span>
                            </div>

                            <div style={{ fontSize: "12.5px", color: "#991b1b" }}>
                              Regular: <strong>৳{Number(formData.regularPrice || 0).toLocaleString()}</strong>
                              {" → "}
                              <span style={{ color: "#dc2626", fontWeight: 800 }}>{formData.discountPercent}% OFF</span>
                              {" → "}
                              Customer Pays: <strong style={{ color: "#15803d", fontSize: "15px" }}>৳{Number(formData.basePrice || 0).toLocaleString()}</strong>
                            </div>
                          </div>
                        </div>
                      )}

                      {formData.discountMode === "CUSTOM" && (
                        <div style={{ background: "#f5f3ff", border: "1px solid #ddd6fe", borderRadius: "8px", padding: "14px" }}>
                          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px", alignItems: "center" }}>
                            <div>
                              <label style={{ display: "block", fontSize: "11.5px", fontWeight: 700, color: "#6d28d9", marginBottom: "4px" }}>
                                Final Selling Price (BDT ৳) *
                              </label>
                              <input
                                type="number"
                                min="1"
                                value={formData.basePrice || ""}
                                onChange={(e) => handleCustomSellingPriceChange(e.target.value)}
                                style={{ width: "100%", padding: "8px 10px", border: "1.5px solid #8b5cf6", borderRadius: "7px", fontSize: "14px", fontWeight: 800, color: "#6d28d9", boxSizing: "border-box" }}
                              />
                            </div>
                            <div style={{ fontSize: "12.5px", color: "#5b21b6" }}>
                              <div>Strikethrough: <strong>৳{Number(formData.oldPrice || 0).toLocaleString()}</strong></div>
                              <div style={{ marginTop: "3px", fontWeight: 700 }}>
                                {formData.discountPercent}% OFF (Save ৳{(Number(formData.oldPrice || 0) - Number(formData.basePrice || 0)).toLocaleString()})
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Coupon Offer Attachment */}
                    <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "16px 18px" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                        <span style={{ fontSize: "12.5px", fontWeight: 800, color: "#0f172a", display: "inline-flex", alignItems: "center", gap: "6px" }}>
                          <Ticket size={15} color="#f59e0b" />
                          <span>Promotional Coupon Code</span>
                        </span>
                        <span style={{ fontSize: "11px", fontWeight: 700, color: formData.discountMode === "NONE" ? "#059669" : "#94a3b8" }}>
                          Fixed Price Products Only
                        </span>
                      </div>

                      {formData.discountMode === "NONE" ? (
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px", alignItems: "center" }}>
                          <div>
                            <input
                              type="text"
                              list="coupon-code-presets"
                              value={formData.couponCode || ""}
                              onChange={(e) => setFormData({ ...formData, couponCode: e.target.value.toUpperCase() })}
                              placeholder="Type or select (e.g. KINGLET15)"
                              style={{
                                width: "100%",
                                padding: "9px 12px",
                                border: formData.couponCode ? "1.5px solid #f59e0b" : "1px solid #cbd5e1",
                                borderRadius: "8px",
                                fontSize: "13px",
                                background: formData.couponCode ? "#fffbeb" : "#fff",
                                color: formData.couponCode ? "#92400e" : "#0f172a",
                                fontWeight: formData.couponCode ? 800 : 500,
                                boxSizing: "border-box",
                              }}
                            />
                            <datalist id="coupon-code-presets">
                              <option value="KINGLET15">KINGLET15 (15% off over ৳50,000)</option>
                              <option value="KINGLET10">KINGLET10 (10% off over ৳20,000)</option>
                              <option value="KINGLET2026">KINGLET2026 (Flat ৳2,000 off over ৳40,000)</option>
                              <option value="EIDSPECIAL">EIDSPECIAL (10% Eid Special)</option>
                            </datalist>
                          </div>
                          <div style={{ fontSize: "12px", color: "#64748b" }}>
                            {formData.couponCode ? (
                              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                <span style={{ color: "#b45309", fontWeight: 700 }}>Active: {formData.couponCode}</span>
                                <button type="button" onClick={() => setFormData({ ...formData, couponCode: "" })} style={{ background: "none", border: "none", color: "#ef4444", fontWeight: 700, cursor: "pointer", textDecoration: "underline" }}>
                                  Remove
                                </button>
                              </div>
                            ) : (
                              "Customers see a 1-click Copy Coupon banner on this product."
                            )}
                          </div>
                        </div>
                      ) : (
                        <div style={{ background: "#f8fafc", border: "1px dashed #cbd5e1", borderRadius: "8px", padding: "12px 14px", fontSize: "12px", color: "#64748b" }}>
                          Coupons are restricted to <strong style={{ color: "#334155" }}>Fixed Price</strong> items. Promotional discounted items cannot stack extra coupons.
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* ====================================================== */}
                {/* TAB 3: PRODUCT IMAGES & STOREFRONT BADGES              */}
                {/* ====================================================== */}
                {modalTab === "media" && (
                  <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
                    <ProductImageManager
                      productId={editingProduct?.id || "draft"}
                      images={formData.images}
                      deferredDelete={true}
                      onChange={(updatedImages) => setFormData({ ...formData, images: updatedImages })}
                    />

                    {/* Card Badge Editor */}
                    {(() => {
                      const baseNum = Number(formData.basePrice) || 0;
                      const oldNum = formData.discountMode !== "NONE" && formData.oldPrice ? Number(formData.oldPrice) : 0;
                      const modalDiscount = baseNum > 0 && oldNum > baseNum ? Math.round(((oldNum - baseNum) / oldNum) * 100) : 0;

                      return (
                        <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "16px 18px" }}>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "16px", marginBottom: "14px", flexWrap: "wrap" }}>
                            <div>
                              <div style={{ fontSize: "12.5px", fontWeight: 800, color: "#0f172a", display: "inline-flex", alignItems: "center", gap: "6px" }}>
                                <Tag size={14} color="#ec2226" />
                                <span>Storefront Card Badges</span>
                              </div>
                              <div style={{ fontSize: "11.5px", color: "#64748b", marginTop: "2px" }}>
                                Configure top-left overlay pills displayed on product cards.
                              </div>
                            </div>

                            <div style={{ background: "#ffffff", border: "1px solid #cbd5e1", borderRadius: "8px", padding: "8px 12px", minWidth: "130px" }}>
                              <div style={{ fontSize: "9.5px", fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", marginBottom: "5px" }}>
                                Card Overlay Preview
                              </div>
                              <div style={{ display: "flex", flexDirection: "column", gap: "4px", alignItems: "flex-start" }}>
                                {modalDiscount > 0 && (
                                  <span style={{ background: "#ec2226", color: "#fff", fontSize: "10px", fontWeight: 800, padding: "2px 7px", borderRadius: "5px" }}>
                                    {modalDiscount}% OFF
                                  </span>
                                )}
                                {formData.badge ? (
                                  <span style={{ background: "#0f172a", color: "#fff", fontSize: "9.5px", fontWeight: 800, padding: "2px 7px", borderRadius: "5px", textTransform: "uppercase" }}>
                                    {formData.badge}
                                  </span>
                                ) : (
                                  modalDiscount === 0 && <span style={{ fontSize: "11px", color: "#94a3b8", fontStyle: "italic" }}>No badges active</span>
                                )}
                              </div>
                            </div>
                          </div>

                          <div style={{ marginBottom: "10px" }}>
                            <label style={{ display: "block", fontSize: "11.5px", fontWeight: 700, color: "#334155", marginBottom: "4px" }}>
                              Custom Badge Label
                            </label>
                            <input
                              type="text"
                              value={formData.badge || ""}
                              onChange={(e) => setFormData({ ...formData, badge: e.target.value })}
                              placeholder="e.g. HOT, BESTSELLER, NEW, LIMITED, EXCLUSIVE"
                              style={{ width: "100%", padding: "9px 12px", border: "1px solid #cbd5e1", borderRadius: "8px", fontSize: "13px", fontWeight: 600, boxSizing: "border-box", background: "#fff" }}
                            />
                          </div>

                          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                            {["HOT", "BESTSELLER", "NEW", "GRAND ENTRY", "POPULAR", "LIMITED", "EXCLUSIVE"].map((tag) => {
                              const isSelected = (formData.badge || "").trim().toUpperCase() === tag;
                              return (
                                <button
                                  key={tag}
                                  type="button"
                                  onClick={() => setFormData({ ...formData, badge: tag })}
                                  style={{
                                    padding: "5px 10px",
                                    borderRadius: "6px",
                                    fontSize: "11px",
                                    fontWeight: 700,
                                    cursor: "pointer",
                                    border: isSelected ? "1px solid #0f172a" : "1px solid #cbd5e1",
                                    background: isSelected ? "#0f172a" : "#ffffff",
                                    color: isSelected ? "#ffffff" : "#334155",
                                  }}
                                >
                                  {tag}
                                </button>
                              );
                            })}
                            {formData.badge && (
                              <button
                                type="button"
                                onClick={() => setFormData({ ...formData, badge: "" })}
                                style={{ padding: "5px 10px", borderRadius: "6px", fontSize: "11px", fontWeight: 700, cursor: "pointer", border: "1px dashed #ef4444", background: "#fef2f2", color: "#dc2626" }}
                              >
                                Clear Badge
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                )}

                {/* ====================================================== */}
                {/* TAB 4: STOREFRONT PLACEMENTS & PUBLISH VISIBILITY      */}
                {/* ====================================================== */}
                {modalTab === "visibility" && (
                  <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
                    <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "18px 20px" }}>
                      <h4 style={{ margin: "0 0 4px", fontSize: "14px", fontWeight: 800, color: "#0f172a" }}>
                        Homepage & Storefront Showcase Placements
                      </h4>
                      <p style={{ margin: "0 0 14px", fontSize: "12px", color: "#64748b" }}>
                        Select the homepage grids and promotional pages where this product should appear:
                      </p>

                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: "12px" }}>
                        {[
                          {
                            key: "isOffer",
                            title: "Flash Sale & Offers",
                            desc: "Homepage Winter Mega Flash Sale grid, /offers & /flash-sale.",
                            color: "#ef4444",
                            bg: "#fff1f2",
                            text: "#b91c1c",
                            Icon: Flame,
                          },
                          {
                            key: "isNewArrival",
                            title: "New Arrival Products",
                            desc: "Homepage Curated 2026 New Arrivals showcase with category tabs.",
                            color: "#10b981",
                            bg: "#f0fdf4",
                            text: "#047857",
                            Icon: Sparkles,
                          },
                          {
                            key: "isShowroomClassic",
                            title: "Showroom Classics",
                            desc: "Homepage Trending Showroom Classics customer favorites grid.",
                            color: "#8b5cf6",
                            bg: "#f5f3ff",
                            text: "#6d28d9",
                            Icon: Landmark,
                          },
                        ].map(({ key, title, desc, color, bg, text, Icon }) => {
                          const checked = Boolean(formData[key]);
                          return (
                            <div
                              key={key}
                              onClick={() => setFormData({ ...formData, [key]: !checked })}
                              style={{
                                cursor: "pointer",
                                padding: "14px",
                                borderRadius: "10px",
                                border: checked ? `2px solid ${color}` : "1.5px solid #cbd5e1",
                                background: checked ? bg : "#ffffff",
                                display: "flex",
                                alignItems: "flex-start",
                                gap: "10px",
                              }}
                            >
                              <input type="checkbox" checked={checked} onChange={() => {}} style={{ marginTop: "3px", accentColor: color, width: "16px", height: "16px" }} />
                              <div style={{ flex: 1 }}>
                                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "6px" }}>
                                  <span style={{ fontWeight: 800, fontSize: "13px", color: checked ? text : "#1e293b", display: "inline-flex", alignItems: "center", gap: "6px" }}>
                                    <Icon size={14} color={checked ? color : "#64748b"} />
                                    {title}
                                  </span>
                                  {checked && (
                                    <span style={{ fontSize: "9.5px", fontWeight: 800, background: color, color: "#fff", padding: "1px 6px", borderRadius: "999px" }}>
                                      ON
                                    </span>
                                  )}
                                </div>
                                <p style={{ margin: "5px 0 0", fontSize: "11.5px", color: "#64748b", lineHeight: 1.4 }}>{desc}</p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Publish & Order Availability Toggles */}
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
                      <label
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "10px",
                          padding: "14px 16px",
                          borderRadius: "10px",
                          border: formData.isActive ? "1.5px solid #10b981" : "1px solid #cbd5e1",
                          background: formData.isActive ? "#ecfdf5" : "#ffffff",
                          cursor: "pointer",
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={formData.isActive}
                          onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                          style={{ width: "17px", height: "17px", accentColor: "#10b981" }}
                        />
                        <div>
                          <div style={{ fontSize: "13px", fontWeight: 700, color: "#0f172a" }}>Active in Storefront</div>
                          <div style={{ fontSize: "11.5px", color: "#64748b" }}>Visible to customers across catalog and search</div>
                        </div>
                      </label>

                      <label
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "10px",
                          padding: "14px 16px",
                          borderRadius: "10px",
                          border: formData.inStock ? "1.5px solid #2563eb" : "1px solid #cbd5e1",
                          background: formData.inStock ? "#eff6ff" : "#ffffff",
                          cursor: "pointer",
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={formData.inStock}
                          onChange={(e) => setFormData({ ...formData, inStock: e.target.checked })}
                          style={{ width: "17px", height: "17px", accentColor: "#2563eb" }}
                        />
                        <div>
                          <div style={{ fontSize: "13px", fontWeight: 700, color: "#0f172a" }}>Available for Order</div>
                          <div style={{ fontSize: "11.5px", color: "#64748b" }}>Allows immediate Add to Cart & Checkout</div>
                        </div>
                      </label>
                    </div>
                  </div>
                )}
              </div>

              {/* Pinned Studio Footer with Step Prev/Next + Preview + Save */}
              <div
                style={{
                  padding: "14px 24px",
                  borderTop: "1px solid #e2e8f0",
                  background: "#f8fafc",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexShrink: 0,
                  gap: "12px",
                  flexWrap: "wrap",
                }}
              >
                {/* Left: Tab Step Controls + Live URL */}
                <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
                  {modalTab !== "basic" && (
                    <button
                      type="button"
                      onClick={() => {
                        const order = ["basic", "pricing", "media", "visibility"];
                        setModalTab(order[Math.max(0, order.indexOf(modalTab) - 1)]);
                      }}
                      style={{ padding: "8px 13px", background: "#ffffff", border: "1px solid #cbd5e1", borderRadius: "7px", fontSize: "12.5px", fontWeight: 700, color: "#334155", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "4px" }}
                    >
                      <ChevronLeft size={14} />
                      <span>Back</span>
                    </button>
                  )}
                  {modalTab !== "visibility" && (
                    <button
                      type="button"
                      onClick={() => {
                        const order = ["basic", "pricing", "media", "visibility"];
                        setModalTab(order[Math.min(3, order.indexOf(modalTab) + 1)]);
                      }}
                      style={{ padding: "8px 14px", background: "#0f172a", border: "none", borderRadius: "7px", fontSize: "12.5px", fontWeight: 700, color: "#ffffff", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "4px" }}
                    >
                      <span>Next Step</span>
                      <ChevronRight size={14} />
                    </button>
                  )}
                  {(formData.slug || editingProduct?.slug) && (
                    <a
                      href={`/product/${formData.slug || editingProduct?.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ padding: "8px 12px", background: "#eff6ff", border: "1px solid #bfdbfe", borderRadius: "7px", fontSize: "12px", fontWeight: 700, color: "#1d4ed8", textDecoration: "none", display: "inline-flex", alignItems: "center", gap: "5px" }}
                    >
                      <ExternalLink size={13} />
                      <span>Open Store URL</span>
                    </a>
                  )}
                </div>

                {/* Right: Cancel + Primary Save/Create CTA */}
                <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    style={{ padding: "9px 18px", background: "#ffffff", border: "1px solid #cbd5e1", borderRadius: "8px", fontSize: "13px", fontWeight: 600, cursor: "pointer", color: "#334155" }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={modalLoading}
                    style={{
                      padding: "9px 22px",
                      background: modalLoading ? "#94a3b8" : "linear-gradient(135deg, #ec2226 0%, #c81e1e 100%)",
                      color: "#fff",
                      border: "none",
                      borderRadius: "8px",
                      fontSize: "13px",
                      fontWeight: 700,
                      cursor: modalLoading ? "not-allowed" : "pointer",
                      boxShadow: "0 4px 12px rgba(236, 34, 38, 0.28)",
                    }}
                  >
                    {modalLoading ? "Saving..." : editingProduct ? "Save Changes" : "Create Product"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* STOREFRONT LIVE PREVIEW MODAL OVERLAY */}
      {previewProduct && (
        <div style={{ position: "relative", zIndex: 3000 }}>
          {/* Admin floating preview banner header */}
          <div
            style={{
              position: "fixed",
              top: "16px",
              left: "50%",
              transform: "translateX(-50%)",
              zIndex: 3100,
              background: "rgba(15, 23, 42, 0.96)",
              backdropFilter: "blur(10px)",
              color: "#ffffff",
              padding: "10px 22px",
              borderRadius: "9999px",
              boxShadow: "0 10px 30px rgba(0, 0, 0, 0.4)",
              border: "1px solid rgba(255, 255, 255, 0.18)",
              display: "flex",
              alignItems: "center",
              gap: "14px",
              fontSize: "13px",
            }}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
              <span style={{ width: "9px", height: "9px", borderRadius: "50%", background: "#10b981", boxShadow: "0 0 10px #10b981" }} />
              <strong style={{ color: "#f8fafc" }}>Storefront Live Preview</strong>
            </span>
            <span style={{ color: "#64748b" }}>•</span>
            <span style={{ color: "#cbd5e1", fontSize: "12px" }}>
              Customer View Simulation
            </span>
            {previewProduct.slug && (
              <a
                href={`/product/${previewProduct.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  color: "#60a5fa",
                  textDecoration: "underline",
                  fontSize: "12px",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "4px",
                }}
              >
                Open Public Page ↗
              </a>
            )}
            <button
              onClick={() => setPreviewProduct(null)}
              style={{
                background: "#ef4444",
                border: "none",
                color: "#ffffff",
                padding: "4px 12px",
                borderRadius: "9999px",
                cursor: "pointer",
                fontSize: "12px",
                fontWeight: 700,
                marginLeft: "6px",
              }}
            >
              Close Preview ✕
            </button>
          </div>

          <KingletProductModal
            product={previewProduct}
            onClose={() => setPreviewProduct(null)}
            onAddToCart={(prod, qty, finish, size) => {
              alert(`[Preview Mode]: Customer would add ${qty}x "${prod.name}" (${finish}, ${size}) to Cart.`);
            }}
            onToggleWishlist={() => {
              alert("[Preview Mode]: Customer added this item to their Wishlist.");
            }}
            onOpenEmi={() => {
              alert("[Preview Mode]: Customer clicked to inspect 0% EMI financing plans.");
            }}
          />
        </div>
      )}
    </div>
  );
}

