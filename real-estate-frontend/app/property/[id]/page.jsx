'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, Building2, MapPin, DollarSign, Image as ImageIcon, ChevronLeft, ChevronRight } from 'lucide-react';

export default function PropertyDetail({ params }) {
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentImage, setCurrentImage] = useState(0);

  useEffect(() => {
    fetchProperty();
  }, []);

  const fetchProperty = async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/properties/${params.id}`
      );
      const data = await response.json();
      setProperty(data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-purple-50">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-20 w-20 border-t-4 border-b-4 border-indigo-600"></div>
          <p className="text-xl font-bold text-gray-800 mt-6">Loading property...</p>
        </div>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-purple-50">
        <div className="text-center">
          <div className="bg-gray-100 w-32 h-32 rounded-full mx-auto mb-6 flex items-center justify-center">
            <Building2 className="w-16 h-16 text-gray-400" />
          </div>
          <h2 className="text-3xl font-bold text-gray-800 mb-4">Property Not Found</h2>
          <Link
            href="/"
            className="inline-flex items-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-xl hover:bg-indigo-700 transition-all font-bold"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Listings
          </Link>
        </div>
      </div>
    );
  }

  const allImages = [property.main_image, ...(property.gallery_images || [])];

  const nextImage = () => {
    setCurrentImage((prev) => (prev + 1) % allImages.length);
  };

  const prevImage = () => {
    setCurrentImage((prev) => (prev - 1 + allImages.length) % allImages.length);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-indigo-600 hover:text-indigo-800 font-bold text-lg mb-8 bg-white px-6 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Listings
        </Link>

        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100">
          {/* Image Gallery */}
          <div className="relative h-96 md:h-[600px] bg-gray-900">
            <img
              src={allImages[currentImage]}
              alt={property.project_name}
              className="w-full h-full object-cover"
            />
            
            {allImages.length > 1 && (
              <>
                <button
                  onClick={prevImage}
                  className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white bg-opacity-90 hover:bg-opacity-100 rounded-full p-4 shadow-2xl transition-all hover:scale-110"
                >
                  <ChevronLeft className="w-6 h-6 text-gray-800" />
                </button>
                <button
                  onClick={nextImage}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white bg-opacity-90 hover:bg-opacity-100 rounded-full p-4 shadow-2xl transition-all hover:scale-110"
                >
                  <ChevronRight className="w-6 h-6 text-gray-800" />
                </button>
                
                <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 flex gap-3">
                  {allImages.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentImage(index)}
                      className={`w-4 h-4 rounded-full transition-all ${
                        currentImage === index 
                          ? 'bg-white w-12' 
                          : 'bg-white bg-opacity-50 hover:bg-opacity-75'
                      }`}
                    />
                  ))}
                </div>

                <div className="absolute top-6 left-6 bg-black bg-opacity-70 text-white px-5 py-3 rounded-full font-bold flex items-center gap-2">
                  <ImageIcon className="w-5 h-5" />
                  {currentImage + 1} / {allImages.length}
                </div>
              </>
            )}
          </div>

          {/* Property Details */}
          <div className="p-8 md:p-12">
            <div className="mb-8">
              <h1 className="text-5xl font-black text-gray-900 mb-4">
                {property.project_name}
              </h1>
              <div className="flex items-center gap-4 text-xl">
                <span className="px-5 py-2 bg-indigo-100 text-indigo-700 rounded-full font-bold">
                  ₹{(property.price / 10000000).toFixed(2)} Crores
                </span>
              </div>
            </div>
            
            <div className="grid md:grid-cols-2 gap-8 mb-10">
              <div className="space-y-5">
                <div className="flex items-start gap-4 p-5 bg-indigo-50 rounded-2xl">
                  <div className="bg-indigo-600 p-3 rounded-xl">
                    <Building2 className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-600 mb-1">Builder</p>
                    <p className="text-xl font-black text-gray-900">{property.builder_name}</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-4 p-5 bg-purple-50 rounded-2xl">
                  <div className="bg-purple-600 p-3 rounded-xl">
                    <MapPin className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-600 mb-1">Location</p>
                    <p className="text-xl font-black text-gray-900">{property.location}</p>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center justify-center p-8 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl border-2 border-indigo-200">
                <div className="text-center">
                  <DollarSign className="w-16 h-16 text-indigo-600 mx-auto mb-4" />
                  <p className="text-sm font-bold text-gray-600 mb-2">Total Price</p>
                  <p className="text-5xl font-black text-indigo-600">
                    ₹{Number(property.price).toLocaleString()}
                  </p>
                </div>
              </div>
            </div>

            {property.description && (
              <div className="border-t-2 border-gray-200 pt-10">
                <h2 className="text-3xl font-bold text-gray-900 mb-6">About This Property</h2>
                <p className="text-xl text-gray-700 leading-relaxed whitespace-pre-line font-medium">
                  {property.description}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}