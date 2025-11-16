"use client";

import React, { useState } from 'react';
import { Upload, X, Image as ImageIcon, Save, Edit, Trash2, Plus, Building2, MapPin, DollarSign, FileText } from 'lucide-react';
import { ArrowLeft } from "lucide-react";
import Link from 'next/link';


const ModernAdminPanel = () => {
  const [mainImageFile, setMainImageFile] = useState(null);
  const [galleryFiles, setGalleryFiles] = useState([]);
  const [properties, setProperties] = useState([
    {
      id: 1,
      project_name: 'Sunset Apartments',
      builder_name: 'ABC Constructions',
      location: 'Mumbai, Maharashtra',
      price: 5000000,
      main_image: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800',
      gallery_images: ['https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800'],
      description: 'Luxury apartments with modern amenities'
    }
  ]);

  const [form, setForm] = useState({
    project_name: '',
    builder_name: '',
    location: '',
    price: '',
    main_image: '',
    gallery_images: [],
    description: ''
  });

  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(true);
  const [mainImagePreview, setMainImagePreview] = useState('');
  const [galleryPreviews, setGalleryPreviews] = useState([]);

  const handleMainImageUpload = (e) => {
  const file = e.target.files[0];
  if (file) {
    setMainImageFile(file); // ← THIS IS IMPORTANT

    const reader = new FileReader();
    reader.onloadend = () => {
      setMainImagePreview(reader.result); // Preview only
    };
    reader.readAsDataURL(file);
  }
};


  const handleGalleryUpload = (e) => {
  const files = Array.from(e.target.files);

  setGalleryFiles((prev) => [...prev, ...files]); // Store actual files

  const previews = [];
  files.forEach((file) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      previews.push(reader.result);
      if (previews.length === files.length) {
        setGalleryPreviews((prev) => [...prev, ...previews]);
      }
    };
    reader.readAsDataURL(file);
  });
};


  const removeGalleryImage = (index) => {
    const newGallery = form.gallery_images.filter((_, i) => i !== index);
    const newPreviews = galleryPreviews.filter((_, i) => i !== index);
    setForm({...form, gallery_images: newGallery});
    setGalleryPreviews(newPreviews);
  };

  const handleSubmit = async (e) => {
  e.preventDefault();

  try {
    const formData = new FormData();

    formData.append("project_name", form.project_name);
    formData.append("builder_name", form.builder_name);
    formData.append("location", form.location);
    formData.append("price", form.price);
    formData.append("description", form.description);

    // MAIN IMAGE
    if (mainImageFile) {
      formData.append("main_image", mainImageFile);
    } else {
      alert("Please upload main image");
      return;
    }

    // GALLERY IMAGES
    galleryFiles.forEach((file) => {
      formData.append("gallery_images", file);
    });

    const res = await fetch("http://localhost:5000/api/properties", {
      method: "POST",
      body: formData, // NO HEADERS — browser sets them automatically
    });

    const data = await res.json();

    if (!res.ok) {
      alert("Error: " + data.error);
      return;
    }

    alert("Property added successfully!");

    setProperties([...properties, data]); // Add to UI

    resetForm();
  } catch (error) {
    console.error("Submit error:", error);
    alert("Something went wrong!");
  }
};


  const handleEdit = (property) => {
    setForm(property);
    setEditId(property.id);
    setMainImagePreview(property.main_image);
    setGalleryPreviews(property.gallery_images || []);
    setShowForm(true);
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleDelete = (id) => {
    if (confirm('Delete this property?')) {
      setProperties(properties.filter(p => p.id !== id));
      alert('Property deleted!');
    }
  };

  const resetForm = () => {
  setForm({
    project_name: "",
    builder_name: "",
    location: "",
    price: "",
    main_image: "",
    gallery_images: [],
    description: "",
  });

  setMainImagePreview("");
  setGalleryPreviews([]);
  setMainImageFile(null);
  setGalleryFiles([]);
  setEditId(null);
};


  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <div className="bg-white shadow-lg border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
  <div className="flex items-center gap-3">
    <div className="bg-gradient-to-br from-indigo-600 to-purple-600 p-3 rounded-xl shadow-lg">
      <Building2 className="w-8 h-8 text-white" />
    </div>
    <div>
      <h1 className="text-3xl font-bold text-slate-900">Property Management</h1>
      <p className="text-sm text-slate-600 mt-1">Manage your real estate listings</p>
    </div>
  </div>

  <div className="flex items-center gap-3">
    {/* BACK BUTTON */}
    <Link
      href="/"
      className="flex items-center gap-2 bg-slate-200 text-slate-700 px-4 py-2 rounded-xl hover:bg-slate-300 transition-all font-medium"
    >
      <ArrowLeft className="w-5 h-5" />
      Back
    </Link>

    {/* ADD NEW PROPERTY BUTTON */}
    <button
      onClick={() => setShowForm(!showForm)}
      className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-6 py-3 rounded-xl hover:shadow-lg transition-all duration-200 font-medium"
    >
      <Plus className="w-5 h-5" />
      {showForm ? 'Hide Form' : 'Add New Property'}
    </button>
  </div>
</div>

        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Form Section */}
        {showForm && (
          <div className="bg-white rounded-2xl shadow-xl mb-8 overflow-hidden border border-slate-200">
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-8 py-6">
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                {editId ? <Edit className="w-6 h-6" /> : <Plus className="w-6 h-6" />}
                {editId ? 'Edit Property' : 'Add New Property'}
              </h2>
            </div>

            <form onSubmit={handleSubmit} className="p-8">
              <div className="grid md:grid-cols-2 gap-6 mb-6">
                {/* Project Name */}
                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
                    <Building2 className="w-4 h-4 text-indigo-600" />
                    Project Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.project_name}
                    onChange={(e) => setForm({...form, project_name: e.target.value})}
                    className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition-all outline-none"
                    placeholder="e.g., Sunset Apartments"
                  />
                </div>

                {/* Builder Name */}
                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
                    <Building2 className="w-4 h-4 text-indigo-600" />
                    Builder Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.builder_name}
                    onChange={(e) => setForm({...form, builder_name: e.target.value})}
                    className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition-all outline-none"
                    placeholder="e.g., ABC Constructions"
                  />
                </div>

                {/* Location */}
                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
                    <MapPin className="w-4 h-4 text-indigo-600" />
                    Location *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.location}
                    onChange={(e) => setForm({...form, location: e.target.value})}
                    className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition-all outline-none"
                    placeholder="e.g., Mumbai, Maharashtra"
                  />
                </div>

                {/* Price */}
                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
                    <DollarSign className="w-4 h-4 text-indigo-600" />
                    Price (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    value={form.price}
                    onChange={(e) => setForm({...form, price: e.target.value})}
                    className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition-all outline-none"
                    placeholder="e.g., 5000000"
                  />
                </div>
              </div>

              {/* Main Image Upload */}
              <div className="mb-6">
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-3">
                  <ImageIcon className="w-4 h-4 text-indigo-600" />
                  Main Property Image *
                </label>
                <div className="border-2 border-dashed border-slate-300 rounded-xl p-6 hover:border-indigo-500 transition-all">
                  {mainImagePreview ? (
                    <div className="relative">
                      <img src={mainImagePreview} alt="Preview" className="w-full h-64 object-cover rounded-lg" />
                      <button
                        type="button"
                        onClick={() => {setMainImagePreview(''); setForm({...form, main_image: ''});}}
                        className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full hover:bg-red-600 shadow-lg"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <label className="flex flex-col items-center justify-center cursor-pointer">
                      <Upload className="w-12 h-12 text-slate-400 mb-3" />
                      <span className="text-sm font-medium text-slate-600 mb-1">Click to upload main image</span>
                      <span className="text-xs text-slate-500">PNG, JPG up to 10MB</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleMainImageUpload}
                        className="hidden"
                        required={!mainImagePreview}
                      />
                    </label>
                  )}
                </div>
              </div>

              {/* Gallery Images Upload */}
              <div className="mb-6">
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-3">
                  <ImageIcon className="w-4 h-4 text-indigo-600" />
                  Gallery Images (Optional)
                </label>
                <div className="border-2 border-dashed border-slate-300 rounded-xl p-6 hover:border-indigo-500 transition-all">
                  <label className="flex flex-col items-center justify-center cursor-pointer mb-4">
                    <Upload className="w-10 h-10 text-slate-400 mb-2" />
                    <span className="text-sm font-medium text-slate-600">Click to upload gallery images</span>
                    <span className="text-xs text-slate-500">Multiple images allowed</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleGalleryUpload}
                      className="hidden"
                    />
                  </label>
                  
                  {galleryPreviews.length > 0 && (
                    <div className="grid grid-cols-3 md:grid-cols-4 gap-4 mt-4">
                      {galleryPreviews.map((preview, index) => (
                        <div key={index} className="relative group">
                          <img src={preview} alt={`Gallery ${index + 1}`} className="w-full h-32 object-cover rounded-lg" />
                          <button
                            type="button"
                            onClick={() => removeGalleryImage(index)}
                            className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Description */}
              <div className="mb-6">
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
                  <FileText className="w-4 h-4 text-indigo-600" />
                  Description
                </label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({...form, description: e.target.value})}
                  rows="4"
                  className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition-all outline-none resize-none"
                  placeholder="Enter property details, features, amenities..."
                />
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3">
                <button
                  type="submit"
                  className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-8 py-3 rounded-xl hover:shadow-lg transition-all duration-200 font-semibold"
                >
                  <Save className="w-5 h-5" />
                  {editId ? 'Update Property' : 'Save Property'}
                </button>
                {editId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="flex items-center gap-2 bg-slate-200 text-slate-700 px-6 py-3 rounded-xl hover:bg-slate-300 transition-all font-medium"
                  >
                    <X className="w-5 h-5" />
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>
        )}

        {/* Properties List */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-200">
          <div className="bg-gradient-to-r from-slate-800 to-slate-900 px-8 py-6">
            <h2 className="text-2xl font-bold text-white">All Properties ({properties.length})</h2>
          </div>
          
          <div className="p-6">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {properties.map((property) => (
                <div key={property.id} className="bg-white border-2 border-slate-200 rounded-xl overflow-hidden hover:shadow-xl transition-all duration-300 group">
                  <div className="relative">
                    <img src={property.main_image} alt={property.project_name} className="w-full h-48 object-cover" />
                    <div className="absolute top-3 right-3 bg-indigo-600 text-white px-3 py-1 rounded-full text-sm font-semibold">
                      ₹{Number(property.price).toLocaleString()}
                    </div>
                  </div>
                  
                  <div className="p-5">
                    <h3 className="text-xl font-bold text-slate-900 mb-2 line-clamp-1">{property.project_name}</h3>
                    <div className="space-y-2 mb-4">
                      <p className="text-sm text-slate-600 flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-indigo-600" />
                        {property.builder_name}
                      </p>
                      <p className="text-sm text-slate-600 flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-indigo-600" />
                        {property.location}
                      </p>
                    </div>
                    
                    <div className="flex gap-2 pt-4 border-t border-slate-200">
                      <button
                        onClick={() => handleEdit(property)}
                        className="flex-1 flex items-center justify-center gap-2 bg-indigo-50 text-indigo-600 py-2 rounded-lg hover:bg-indigo-100 transition-all font-medium"
                      >
                        <Edit className="w-4 h-4" />
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(property.id)}
                        className="flex-1 flex items-center justify-center gap-2 bg-red-50 text-red-600 py-2 rounded-lg hover:bg-red-100 transition-all font-medium"
                      >
                        <Trash2 className="w-4 h-4" />
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ModernAdminPanel;