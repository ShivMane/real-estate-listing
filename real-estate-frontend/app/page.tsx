'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, MapPin, DollarSign, Building2, Filter, Home as HomeIcon } from 'lucide-react';

export default function Home() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    location: '',
    minPrice: '',
    maxPrice: '',
    search: ''
  });

  useEffect(() => {
    fetchProperties();
  }, []);

  const fetchProperties = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filters.location) params.append('location', filters.location);
      if (filters.minPrice) params.append('minPrice', filters.minPrice);
      if (filters.maxPrice) params.append('maxPrice', filters.maxPrice);
      if (filters.search) params.append('search', filters.search);
      
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/properties?${params}`
      );
      const data = await response.json();
      setProperties(data);
    } catch (error) {
      console.error('Error fetching properties:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Hero Header */}
      <header className="bg-white shadow-xl border-b-4 border-indigo-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-2xl blur-lg opacity-50"></div>
                <div className="relative bg-gradient-to-br from-indigo-600 to-purple-600 p-4 rounded-2xl">
                  <HomeIcon className="w-10 h-10 text-white" />
                </div>
              </div>
              <div>
                <h1 className="text-4xl font-black text-gray-900 tracking-tight">Property Hub</h1>
                <p className="text-gray-600 font-semibold mt-1">Find your dream property</p>
              </div>
            </div>
            <Link
              href="/admin"
              className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-8 py-4 rounded-xl hover:shadow-2xl hover:scale-105 transition-all duration-300 font-bold text-lg"
            >
              <Building2 className="w-6 h-6" />
              Admin Panel
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Search & Filter Section */}
        <div className="bg-white rounded-3xl shadow-2xl p-8 mb-10 border border-gray-100">
          <div className="flex items-center gap-3 mb-6">
            <Filter className="w-7 h-7 text-indigo-600" />
            <h2 className="text-2xl font-bold text-gray-900">Search Properties</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                Search by Name
              </label>
              <div className="relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  name="search"
                  placeholder="Project name..."
                  value={filters.search}
                  onChange={handleFilterChange}
                  className="w-full border-2 border-gray-300 rounded-xl pl-12 pr-4 py-4 text-base font-medium text-gray-900 placeholder-gray-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition-all outline-none"
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                Location
              </label>
              <div className="relative">
                <MapPin className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  name="location"
                  placeholder="City or area..."
                  value={filters.location}
                  onChange={handleFilterChange}
                  className="w-full border-2 border-gray-300 rounded-xl pl-12 pr-4 py-4 text-base font-medium text-gray-900 placeholder-gray-400 focus:border-purple-500 focus:ring-4 focus:ring-purple-100 transition-all outline-none"
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                Min Price (₹)
              </label>
              <div className="relative">
                <DollarSign className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="number"
                  name="minPrice"
                  placeholder="Min price"
                  value={filters.minPrice}
                  onChange={handleFilterChange}
                  className="w-full border-2 border-gray-300 rounded-xl pl-12 pr-4 py-4 text-base font-medium text-gray-900 placeholder-gray-400 focus:border-green-500 focus:ring-4 focus:ring-green-100 transition-all outline-none"
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                Max Price (₹)
              </label>
              <div className="relative">
                <DollarSign className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="number"
                  name="maxPrice"
                  placeholder="Max price"
                  value={filters.maxPrice}
                  onChange={handleFilterChange}
                  className="w-full border-2 border-gray-300 rounded-xl pl-12 pr-4 py-4 text-base font-medium text-gray-900 placeholder-gray-400 focus:border-green-500 focus:ring-4 focus:ring-green-100 transition-all outline-none"
                />
              </div>
            </div>
          </div>
          
          <button
            onClick={fetchProperties}
            className="w-full md:w-auto flex items-center justify-center gap-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-10 py-4 rounded-xl hover:shadow-2xl hover:scale-105 transition-all duration-300 font-bold text-lg"
          >
            <Search className="w-6 h-6" />
            Search Properties
          </button>
        </div>

        {/* Properties Grid */}
        {loading ? (
          <div className="text-center py-20">
            <div className="inline-block animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-indigo-600"></div>
            <p className="text-gray-600 text-xl font-bold mt-6">Loading properties...</p>
          </div>
        ) : properties.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl shadow-xl">
            <div className="bg-gray-100 w-32 h-32 rounded-full mx-auto mb-6 flex items-center justify-center">
              <Building2 className="w-16 h-16 text-gray-400" />
            </div>
            <h3 className="text-3xl font-bold text-gray-800 mb-3">No Properties Found</h3>
            <p className="text-gray-600 text-lg">Try adjusting your search filters</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {properties.map((property) => (
              <Link
                key={property.id}
                href={`/property/${property.id}`}
                className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl hover:scale-105 transition-all duration-300 border-2 border-gray-100 group"
              >
                <div className="relative h-56 overflow-hidden">
                  <img
                    src={property.main_image}
                    alt={property.project_name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute top-4 right-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-4 py-2 rounded-full font-bold text-base shadow-lg">
                    ₹{(property.price / 10000000).toFixed(2)}Cr
                  </div>
                </div>
                
                <div className="p-6">
                  <h3 className="text-2xl font-black text-gray-900 mb-3 line-clamp-1">
                    {property.project_name}
                  </h3>
                  <div className="space-y-2 mb-4">
                    <p className="text-base text-gray-700 flex items-center gap-2 font-semibold">
                      <Building2 className="w-5 h-5 text-indigo-600 flex-shrink-0" />
                      <span className="line-clamp-1">{property.builder_name}</span>
                    </p>
                    <p className="text-base text-gray-700 flex items-center gap-2 font-semibold">
                      <MapPin className="w-5 h-5 text-pink-600 flex-shrink-0" />
                      <span className="line-clamp-1">{property.location}</span>
                    </p>
                  </div>
                  <p className="text-3xl font-black text-indigo-600">
                    ₹{Number(property.price).toLocaleString()}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}