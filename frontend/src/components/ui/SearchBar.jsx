// components/search/SearchBar.jsx
import { useSearch } from '../../hooks/useSearch';

const SearchBar = () => {
  const { query, handleSearch } = useSearch();

  return (
    <input
      type="text"
      value={query}
      onChange={handleSearch}
      placeholder="Search products..."
      className="w-full p-2 rounded border"
    />
  );
};

export default SearchBar;
