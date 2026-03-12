import React, { useState, useRef } from 'react';
import { db } from '../services/dbService';
import { Tenant, User, Order, Product, Category, ProductOptionGroup } from '../types';

interface DashboardProps {
  tenant: Tenant;
  user: User;
  onBack: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ tenant, user, onBack }) => {
  const [activeTab, setActiveTab] = useState<'sales' | 'products'>('sales');
  const [orders] = useState<Order[]>(db.getOrders(tenant.id));
  const [products, setProducts] = useState<Product[]>(db.getProducts(tenant.id));
  const [categories, setCategories] = useState<Category[]>(db.getCategories(tenant.id));

  // Form State for new product
  const [isAdding, setIsAdding] = useState(false);
  
  // Basic Fields
  const [newProdName, setNewProdName] = useState('');
  const [newProdPrice, setNewProdPrice] = useState('');
  const [newProdStock, setNewProdStock] = useState('100');
  const [newProdCategory, setNewProdCategory] = useState(categories[0]?.id || '');
  const [newProdImage, setNewProdImage] = useState<string>('');
  
  // Category Creation State
  const [isCreatingCat, setIsCreatingCat] = useState(false);
  const [newCatName, setNewCatName] = useState('');

  // Addons State
  const [newProdOptions, setNewProdOptions] = useState<ProductOptionGroup[]>([]);

  // File Input Ref
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewProdImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddCategory = () => {
    if (!newCatName.trim()) return;
    const cat = db.addCategory(tenant.id, newCatName);
    setCategories([...categories, cat]);
    setNewProdCategory(cat.id);
    setIsCreatingCat(false);
    setNewCatName('');
  };

  const addOptionGroup = () => {
    setNewProdOptions([
      ...newProdOptions,
      {
        id: `opt_${Date.now()}`,
        name: '',
        required: false,
        values: []
      }
    ]);
  };

  const updateOptionGroup = (idx: number, field: keyof ProductOptionGroup, val: any) => {
    const updated = [...newProdOptions];
    updated[idx] = { ...updated[idx], [field]: val };
    setNewProdOptions(updated);
  };

  const addOptionValue = (groupIdx: number) => {
    const updated = [...newProdOptions];
    updated[groupIdx].values.push({ name: '', price: 0 });
    setNewProdOptions(updated);
  };

  const updateOptionValue = (groupIdx: number, valIdx: number, field: 'name'|'price', val: any) => {
    const updated = [...newProdOptions];
    updated[groupIdx].values[valIdx] = { 
      ...updated[groupIdx].values[valIdx], 
      [field]: field === 'price' ? parseFloat(val) : val 
    };
    setNewProdOptions(updated);
  };

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdName || !newProdPrice) return;
    
    // Safety check for category
    let finalCategoryId = newProdCategory;
    if (!finalCategoryId && categories.length > 0) finalCategoryId = categories[0].id;

    const prod = db.addProduct(tenant.id, {
      categoryId: finalCategoryId,
      name: newProdName,
      price: parseFloat(newProdPrice),
      stock: parseInt(newProdStock) || 0,
      imageUrl: newProdImage,
      options: newProdOptions
    });
    
    setProducts(prev => [...prev, prod]);
    
    // Reset Form
    setIsAdding(false);
    setNewProdName('');
    setNewProdPrice('');
    setNewProdStock('100');
    setNewProdImage('');
    setNewProdOptions([]);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
       <header className="bg-white shadow-sm flex-none h-16 px-4 flex items-center justify-between border-b border-gray-200">
        <h1 className="font-bold text-xl text-gray-800">Manager Dashboard</h1>
        <button onClick={onBack} className="text-primary font-medium hover:underline">
          Return to Register
        </button>
      </header>

      <div className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-8">
        
        {/* Tabs */}
        <div className="flex space-x-4 mb-6 border-b border-gray-200 pb-1">
          <button 
            onClick={() => setActiveTab('sales')}
            className={`pb-3 px-1 font-medium text-sm ${activeTab === 'sales' ? 'border-b-2 border-primary text-primary' : 'text-gray-500'}`}
          >
            Sales History
          </button>
           <button 
            onClick={() => setActiveTab('products')}
            className={`pb-3 px-1 font-medium text-sm ${activeTab === 'products' ? 'border-b-2 border-primary text-primary' : 'text-gray-500'}`}
          >
            Inventory & Menu
          </button>
        </div>

        {activeTab === 'sales' && (
          <div className="space-y-4">
             <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              <div className="bg-white p-6 rounded-lg shadow-sm">
                <h3 className="text-sm font-medium text-gray-500">Total Revenue</h3>
                <p className="text-2xl font-bold text-gray-900">₱{orders.reduce((sum, o) => sum + o.total, 0).toFixed(2)}</p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow-sm">
                <h3 className="text-sm font-medium text-gray-500">Total Orders</h3>
                <p className="text-2xl font-bold text-gray-900">{orders.length}</p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow-sm">
                <h3 className="text-sm font-medium text-gray-500">Avg. Order Value</h3>
                <p className="text-2xl font-bold text-gray-900">
                  ₱{orders.length > 0 ? (orders.reduce((sum, o) => sum + o.total, 0) / orders.length).toFixed(2) : '0.00'}
                </p>
              </div>
            </div>

            <h3 className="text-lg font-bold text-gray-800 mb-4">Recent Transactions</h3>
            <div className="bg-white shadow overflow-hidden sm:rounded-md">
              <ul className="divide-y divide-gray-200">
                {orders.map(order => (
                  <li key={order.id} className="px-6 py-4">
                    <div className="flex items-center justify-between">
                      <div className="text-sm">
                        <p className="font-medium text-primary">Order #{order.id.slice(-4)}</p>
                        <p className="text-gray-500">{new Date(order.createdAt).toLocaleString()}</p>
                      </div>
                      <div className="text-right">
                         <p className="text-lg font-bold text-gray-900">${order.total.toFixed(2)}</p>
                         <p className="text-xs text-green-600 bg-green-50 px-2 py-0.5 rounded-full inline-block">{order.status}</p>
                      </div>
                    </div>
                  </li>
                ))}
                {orders.length === 0 && <li className="p-6 text-center text-gray-500">No sales yet. Go make some money!</li>}
              </ul>
            </div>
          </div>
        )}

        {activeTab === 'products' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-gray-800">Product Catalog</h3>
              <button 
                onClick={() => setIsAdding(!isAdding)}
                className="bg-primary text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-600 shadow-sm"
              >
                {isAdding ? 'Cancel' : '+ Add New Product'}
              </button>
            </div>

            {isAdding && (
              <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 mb-8 animate-fade-in">
                <h4 className="text-lg font-bold mb-4 text-gray-800">Add New Product</h4>
                <form onSubmit={handleAddProduct} className="space-y-6">
                  
                  {/* Top Row: Image, Name, Price, Stock */}
                  <div className="flex flex-col md:flex-row gap-6">
                    {/* Image Uploader */}
                    <div className="flex-none">
                       <div 
                         onClick={() => fileInputRef.current?.click()}
                         className="w-32 h-32 bg-gray-100 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 transition-colors overflow-hidden"
                       >
                         {newProdImage ? (
                           <img src={newProdImage} alt="Preview" className="w-full h-full object-cover" />
                         ) : (
                           <>
                             <span className="text-2xl text-gray-400">+</span>
                             <span className="text-xs text-gray-500">Upload Image</span>
                           </>
                         )}
                       </div>
                       <input 
                         type="file" 
                         ref={fileInputRef} 
                         onChange={handleImageUpload} 
                         accept="image/*" 
                         className="hidden" 
                       />
                    </div>

                    <div className="flex-1 space-y-4">
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">Product Name</label>
                        <input 
                          required 
                          value={newProdName} 
                          onChange={e => setNewProdName(e.target.value)} 
                          className="w-full rounded-md border border-gray-300 p-2 text-sm focus:ring-primary focus:border-primary" 
                          placeholder="e.g. Signature Burger" 
                        />
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-medium text-gray-700 mb-1">Price ($)</label>
                          <input 
                            required 
                            type="number" 
                            step="0.01" 
                            value={newProdPrice} 
                            onChange={e => setNewProdPrice(e.target.value)} 
                            className="w-full rounded-md border border-gray-300 p-2 text-sm" 
                            placeholder="0.00" 
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-700 mb-1">Stock Qty</label>
                          <input 
                            required 
                            type="number" 
                            value={newProdStock} 
                            onChange={e => setNewProdStock(e.target.value)} 
                            className="w-full rounded-md border border-gray-300 p-2 text-sm" 
                            placeholder="100" 
                          />
                        </div>
                      </div>

                      {/* Category Selector */}
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">Category</label>
                        {isCreatingCat ? (
                          <div className="flex gap-2">
                             <input 
                               value={newCatName}
                               onChange={e => setNewCatName(e.target.value)}
                               className="flex-1 rounded-md border border-gray-300 p-2 text-sm"
                               placeholder="New Category Name"
                               autoFocus
                             />
                             <button type="button" onClick={handleAddCategory} className="bg-green-600 text-white px-3 rounded-md text-xs">Save</button>
                             <button type="button" onClick={() => setIsCreatingCat(false)} className="text-gray-500 text-xs px-2">Cancel</button>
                          </div>
                        ) : (
                          <div className="flex gap-2">
                            <select 
                              value={newProdCategory} 
                              onChange={e => {
                                if(e.target.value === 'NEW') setIsCreatingCat(true);
                                else setNewProdCategory(e.target.value);
                              }}
                              className="w-full rounded-md border border-gray-300 p-2 text-sm"
                            >
                              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                              <option value="NEW">+ Create New Category...</option>
                            </select>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Addons Builder */}
                  <div className="border-t border-gray-100 pt-4">
                    <div className="flex justify-between items-center mb-2">
                       <label className="block text-sm font-bold text-gray-800">Addons & Modifiers</label>
                       <button type="button" onClick={addOptionGroup} className="text-xs text-primary font-medium hover:underline">+ Add Group (e.g. Size)</button>
                    </div>
                    
                    <div className="space-y-4">
                      {newProdOptions.map((group, gIdx) => (
                        <div key={group.id} className="bg-gray-50 p-3 rounded-md border border-gray-200">
                          <div className="flex gap-2 mb-2">
                            <input 
                              placeholder="Group Name (e.g. Toppings)"
                              value={group.name}
                              onChange={e => updateOptionGroup(gIdx, 'name', e.target.value)}
                              className="flex-1 text-sm p-1 border rounded"
                            />
                            <label className="flex items-center gap-1 text-xs text-gray-600">
                              <input 
                                type="checkbox" 
                                checked={group.required} 
                                onChange={e => updateOptionGroup(gIdx, 'required', e.target.checked)}
                              />
                              Required
                            </label>
                            <button type="button" onClick={() => {
                              const updated = newProdOptions.filter((_, i) => i !== gIdx);
                              setNewProdOptions(updated);
                            }} className="text-red-500 text-xs px-2">Remove</button>
                          </div>
                          
                          <div className="pl-4 border-l-2 border-gray-300 space-y-2">
                            {group.values.map((val, vIdx) => (
                               <div key={vIdx} className="flex gap-2 items-center">
                                  <input 
                                    placeholder="Option Name"
                                    value={val.name}
                                    onChange={e => updateOptionValue(gIdx, vIdx, 'name', e.target.value)}
                                    className="flex-1 text-xs p-1 border rounded"
                                  />
                                  <div className="flex items-center gap-1">
                                    <span className="text-xs text-gray-500">+$</span>
                                    <input 
                                      type="number"
                                      placeholder="0.00"
                                      value={val.price}
                                      onChange={e => updateOptionValue(gIdx, vIdx, 'price', e.target.value)}
                                      className="w-16 text-xs p-1 border rounded"
                                    />
                                  </div>
                               </div>
                            ))}
                            <button type="button" onClick={() => addOptionValue(gIdx)} className="text-xs text-gray-500 hover:text-gray-900">+ Add Choice</button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex justify-end pt-4">
                    <button type="submit" className="bg-primary text-white px-6 py-2 rounded-md font-bold shadow-md hover:bg-blue-700 transition-colors">
                      Save Product
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Product List */}
            <div className="bg-white shadow overflow-hidden sm:rounded-md">
              <ul className="divide-y divide-gray-200">
                {products.map(product => {
                  const catName = categories.find(c => c.id === product.categoryId)?.name || 'Uncategorized';
                  return (
                    <li key={product.id} className="px-6 py-4 flex gap-4 items-center hover:bg-gray-50">
                      {/* Thumbnail */}
                      <div className="h-12 w-12 rounded-md bg-gray-100 border border-gray-200 flex-none overflow-hidden">
                        {product.imageUrl ? (
                           <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
                        ) : (
                           <div className="w-full h-full flex items-center justify-center text-gray-300 text-xs">IMG</div>
                        )}
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-gray-900">{product.name}</p>
                          <span className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-500 text-xs">{catName}</span>
                        </div>
                        <div className="text-sm text-gray-500 flex gap-4">
                          <span>Stock: {product.stock}</span>
                          {product.options && product.options.length > 0 && (
                            <span className="text-blue-600">{product.options.length} Modifier Groups</span>
                          )}
                        </div>
                      </div>
                      <div className="text-sm font-bold text-gray-900">
                        ${product.price.toFixed(2)}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
