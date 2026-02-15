import React, { useState, useEffect, useMemo } from 'react';
import { db } from '../services/dbService';
import { Tenant, User, Product, Category, OrderItem, ProductOptionValue } from '../types';

interface POSProps {
  tenant: Tenant;
  user: User;
  onLogout: () => void;
  onDashboard: () => void;
}

export const POS: React.FC<POSProps> = ({ tenant, user, onLogout, onDashboard }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [cart, setCart] = useState<OrderItem[]>([]);
  const [showCheckout, setShowCheckout] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // --- Modal State for Product Options ---
  const [configuringProduct, setConfiguringProduct] = useState<Product | null>(null);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, ProductOptionValue>>({});

  // Initial Data Fetch
  useEffect(() => {
    setProducts(db.getProducts(tenant.id));
    setCategories(db.getCategories(tenant.id));
  }, [tenant.id]);

  // Derived State
  const filteredProducts = useMemo(() => {
    let result = products;
    if (activeCategory !== 'all') {
      result = result.filter(p => p.categoryId === activeCategory);
    }
    if (searchQuery) {
      result = result.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()));
    }
    return result;
  }, [products, activeCategory, searchQuery]);

  const cartTotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + (item.priceAtSale * item.quantity), 0);
  }, [cart]);

  // --- Handlers ---

  const handleProductClick = (product: Product) => {
    // If product has options, open modal
    if (product.options && product.options.length > 0) {
      // Pre-select defaults if needed, or clear selections
      setConfiguringProduct(product);
      setSelectedOptions({});
    } else {
      // Add directly to cart
      addToCart(product, [], product.price);
    }
  };

  const handleOptionSelect = (groupId: string, value: ProductOptionValue) => {
    setSelectedOptions(prev => ({
      ...prev,
      [groupId]: value
    }));
  };

  const confirmProductConfiguration = () => {
    if (!configuringProduct) return;

    // Validate required options
    const missingRequired = configuringProduct.options?.filter(opt => opt.required && !selectedOptions[opt.id]);
    if (missingRequired && missingRequired.length > 0) {
      alert(`Please select ${missingRequired[0].name}`);
      return;
    }

    // Calculate total price with addons
    let finalPrice = configuringProduct.price;
    const variantParts: string[] = [];

    Object.entries(selectedOptions).forEach(([groupId, val]) => {
      finalPrice += val.price;
      const groupName = configuringProduct.options?.find(g => g.id === groupId)?.name;
      variantParts.push(`${groupName}: ${val.name}`);
    });

    addToCart(configuringProduct, variantParts, finalPrice);
    
    // Close modal
    setConfiguringProduct(null);
    setSelectedOptions({});
  };

  const addToCart = (product: Product, variantParts: string[], finalPrice: number) => {
    const variantString = variantParts.join(', ');
    
    setCart(prev => {
      // Find exact match (same product AND same variants)
      const existingItemIndex = prev.findIndex(item => 
        item.productId === product.id && item.variantDetails === variantString
      );

      if (existingItemIndex >= 0) {
        // Update quantity
        const newCart = [...prev];
        newCart[existingItemIndex].quantity += 1;
        return newCart;
      }

      // Add new item
      return [...prev, {
        id: `item_${Date.now()}`,
        productId: product.id,
        productName: product.name,
        quantity: 1,
        priceAtSale: finalPrice,
        variantDetails: variantString
      }];
    });
  };

  const removeFromCart = (itemId: string) => {
    setCart(prev => prev.filter(item => item.id !== itemId));
  };

  const updateQuantity = (itemId: string, delta: number) => {
    setCart(prev => {
      return prev.map(item => {
        if (item.id === itemId) {
          const newQty = Math.max(0, item.quantity + delta);
          return { ...item, quantity: newQty };
        }
        return item;
      }).filter(item => item.quantity > 0);
    });
  };

  const handleCheckout = () => {
    if (cart.length === 0) return;
    db.createOrder(tenant.id, user.id, cart, cartTotal);
    setCart([]);
    setShowCheckout(false);
    alert('Order Processed! Receipt would print now.');
  };

  return (
    <div className="h-full flex flex-col bg-gray-100 overflow-hidden relative">
      {/* Header */}
      <header className="bg-white shadow-sm flex-none h-16 px-4 flex items-center justify-between z-10">
        <div className="flex items-center gap-3">
          <div className="font-bold text-lg text-gray-800">{tenant.name}</div>
          <span className="text-xs px-2 py-1 bg-green-100 text-green-800 rounded-full hidden sm:block">Online</span>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={onDashboard} className="p-2 text-gray-600 hover:bg-gray-100 rounded-md text-sm">
            Dashboard
          </button>
          <div className="h-8 w-8 bg-primary rounded-full flex items-center justify-center text-white font-bold text-xs">
            {user.name.charAt(0)}
          </div>
          <button onClick={onLogout} className="text-sm text-red-600 font-medium ml-2">Exit</button>
        </div>
      </header>

      {/* Main Layout */}
      <div className="flex-1 flex overflow-hidden relative">
        
        {/* Left Side: Product Grid */}
        <div className={`flex-1 flex flex-col h-full transition-all duration-300 ${showCheckout ? 'w-0 hidden md:flex' : 'w-full'}`}>
          
          {/* Categories & Search */}
          <div className="bg-white p-3 shadow-sm flex gap-2 overflow-x-auto no-scrollbar items-center">
            <button 
              onClick={() => setActiveCategory('all')}
              className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition-colors ${activeCategory === 'all' ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600'}`}
            >
              All Items
            </button>
            {categories.map(cat => (
              <button 
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition-colors ${activeCategory === cat.id ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600'}`}
              >
                {cat.name}
              </button>
            ))}
            <input 
               type="text" 
               placeholder="Search..." 
               className="ml-auto bg-gray-100 border-none rounded-full px-4 py-2 text-sm w-32 focus:w-48 transition-all"
               value={searchQuery}
               onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Grid */}
          <div className="flex-1 overflow-y-auto p-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 gap-4 pb-24">
              {filteredProducts.map(product => (
                <button
                  key={product.id}
                  onClick={() => handleProductClick(product)}
                  className="bg-white p-4 rounded-xl shadow-sm hover:shadow-md transition-all active:scale-95 text-left flex flex-col h-32 md:h-40 justify-between border border-transparent hover:border-primary/20 relative group"
                >
                  <div className="font-semibold text-gray-800 line-clamp-2 leading-tight">{product.name}</div>
                  <div className="mt-2">
                    <div className="text-primary font-bold text-lg">${product.price.toFixed(2)}</div>
                    <div className="text-xs text-gray-400">{product.stock} left</div>
                  </div>
                  {/* Indicator if product has options */}
                  {product.options && product.options.length > 0 && (
                    <div className="absolute top-2 right-2 text-gray-300 group-hover:text-primary">
                       <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path></svg>
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Side: Cart */}
        <div className={`
          bg-white shadow-xl flex flex-col z-20
          absolute inset-0 md:relative md:inset-auto md:w-96 border-l border-gray-200
          transition-transform duration-300 ease-in-out
          ${showCheckout ? 'translate-x-0' : 'translate-x-full md:translate-x-0'}
        `}>
          <div className="p-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-800">Current Order</h2>
            <button onClick={() => setShowCheckout(false)} className="md:hidden p-2 text-gray-500">
              Close
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {cart.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-gray-400">
                <p>Cart is empty</p>
                <p className="text-xs">Select items to start sale</p>
              </div>
            ) : (
              cart.map(item => (
                <div key={item.id} className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="text-sm font-medium text-gray-900">{item.productName}</div>
                    {item.variantDetails && (
                      <div className="text-xs text-gray-500 italic">{item.variantDetails}</div>
                    )}
                    <div className="text-xs text-gray-500">${item.priceAtSale.toFixed(2)} / unit</div>
                  </div>
                  <div className="flex items-center gap-3 bg-gray-50 rounded-lg p-1">
                    <button onClick={() => updateQuantity(item.id, -1)} className="w-8 h-8 flex items-center justify-center text-gray-600 bg-white rounded shadow-sm active:bg-gray-100">-</button>
                    <span className="text-sm font-bold w-4 text-center">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.id, 1)} className="w-8 h-8 flex items-center justify-center text-primary bg-white rounded shadow-sm active:bg-gray-100">+</button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="p-4 bg-gray-50 border-t border-gray-200">
            <div className="flex justify-between text-sm mb-2 text-gray-600">
              <span>Subtotal</span>
              <span>${cartTotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm mb-4 text-gray-600">
              <span>Tax (10%)</span>
              <span>${(cartTotal * 0.1).toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-xl font-bold mb-6 text-gray-900">
              <span>Total</span>
              <span>${(cartTotal * 1.1).toFixed(2)}</span>
            </div>
            <button 
              onClick={handleCheckout}
              disabled={cart.length === 0}
              className="w-full bg-primary text-white py-4 rounded-xl text-lg font-bold shadow-lg shadow-blue-500/30 active:scale-[0.98] transition-all disabled:opacity-50 disabled:shadow-none"
            >
              Charge ${(cartTotal * 1.1).toFixed(2)}
            </button>
          </div>
        </div>
      </div>

      {/* Product Configuration Modal */}
      {configuringProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
               <div>
                  <h3 className="text-lg font-bold text-gray-900">{configuringProduct.name}</h3>
                  <p className="text-sm text-primary font-bold">${configuringProduct.price.toFixed(2)} base</p>
               </div>
               <button onClick={() => setConfiguringProduct(null)} className="text-gray-400 hover:text-gray-600">
                 <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
               </button>
            </div>
            
            <div className="p-6 overflow-y-auto space-y-6">
               {configuringProduct.options?.map(group => (
                 <div key={group.id}>
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-bold text-gray-800">{group.name}</h4>
                      {group.required && <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full">Required</span>}
                    </div>
                    <div className="space-y-2">
                       {group.values.map((val, idx) => {
                          const isSelected = selectedOptions[group.id]?.name === val.name;
                          return (
                            <label key={idx} className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-all ${isSelected ? 'border-primary bg-blue-50' : 'border-gray-200 hover:border-gray-300'}`}>
                               <div className="flex items-center gap-3">
                                  <input 
                                    type="radio" 
                                    name={group.id} 
                                    className="w-4 h-4 text-primary focus:ring-primary" 
                                    checked={isSelected}
                                    onChange={() => handleOptionSelect(group.id, val)}
                                  />
                                  <span className={`text-sm ${isSelected ? 'font-medium text-gray-900' : 'text-gray-600'}`}>{val.name}</span>
                               </div>
                               {val.price > 0 && (
                                 <span className="text-xs font-medium text-gray-500">+{val.price.toFixed(2)}</span>
                               )}
                            </label>
                          )
                       })}
                    </div>
                 </div>
               ))}
            </div>

            <div className="p-4 border-t border-gray-100 bg-gray-50">
               <button 
                 onClick={confirmProductConfiguration}
                 className="w-full bg-primary text-white py-3 rounded-xl font-bold shadow-lg shadow-blue-500/20 active:scale-[0.98] transition-all"
               >
                 Add to Order
               </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Bar */}
      {!showCheckout && cart.length > 0 && (
        <div className="md:hidden fixed bottom-4 left-4 right-4 z-30">
          <button 
            onClick={() => setShowCheckout(true)}
            className="w-full bg-gray-900 text-white py-4 rounded-xl flex items-center justify-between px-6 shadow-2xl"
          >
            <div className="flex items-center gap-2">
              <span className="bg-primary px-2 py-0.5 rounded text-xs font-bold">{cart.reduce((a, b) => a + b.quantity, 0)}</span>
              <span className="font-medium">View Order</span>
            </div>
            <span className="font-bold text-lg">${(cartTotal * 1.1).toFixed(2)}</span>
          </button>
        </div>
      )}
    </div>
  );
};