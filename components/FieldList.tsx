import React from 'react';
import { Field } from '../types';
import { MapPin, Droplets, Thermometer, Calendar } from 'lucide-react';

interface FieldListProps {
  fields: Field[];
}

const FieldList: React.FC<FieldListProps> = ({ fields }) => {
  return (
    <div className="space-y-6">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Fields</h1>
          <p className="text-gray-500">Manage and monitor your crop status.</p>
        </div>
        <button className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium transition-colors">
          + Add Field
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {fields.map((field) => (
          <div key={field.id} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-md transition-shadow group">
            <div className="h-48 overflow-hidden relative">
              <img 
                src={field.imageUrl} 
                alt={field.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute top-4 right-4">
                <span className={`
                  px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide
                  ${field.status === 'Healthy' ? 'bg-green-500 text-white' : 
                    field.status === 'Critical' ? 'bg-red-500 text-white' : 'bg-yellow-500 text-white'}
                `}>
                  {field.status}
                </span>
              </div>
            </div>
            
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">{field.name}</h3>
                  <p className="text-green-600 font-medium">{field.crop}</p>
                </div>
                <div className="text-right">
                  <span className="text-2xl font-bold text-gray-900">{field.acres}</span>
                  <p className="text-xs text-gray-500 uppercase">Acres</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="flex items-center gap-2 text-gray-600 bg-blue-50 p-2 rounded-lg">
                  <Droplets className="w-4 h-4 text-blue-500" />
                  <span className="text-sm font-medium">{field.moisture}% Moisture</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600 bg-orange-50 p-2 rounded-lg">
                  <Thermometer className="w-4 h-4 text-orange-500" />
                  <span className="text-sm font-medium">{field.temperature}°C</span>
                </div>
              </div>

              <div className="flex items-center gap-2 text-sm text-gray-400 border-t border-gray-100 pt-4">
                <Calendar className="w-4 h-4" />
                <span>Planted: {new Date(field.plantedDate).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FieldList;
