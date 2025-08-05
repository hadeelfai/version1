import React from 'react';
import { useAppContext } from '../../context/AppContext';

const CategoryCard = ({ category }) => {
  const { setSelectedCategory } = useAppContext();

  const handleCategoryClick = () => {
    setSelectedCategory(category.name.toLowerCase());
  };

  return (
    <div
      className="bg-white rounded-lg shadow-md p-6 text-center hover:shadow-lg transition-shadow cursor-pointer"
      onClick={handleCategoryClick}
    >
      <div className={`${category.color} w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-4`}>
        <category.icon className="w-6 h-6 text-white" />
      </div>
      <h4 className="font-semibold text-gray-800">{category.name}</h4>
    </div>
  );
};

export default CategoryCard;