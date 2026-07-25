import { useState, useEffect } from 'react'

interface SearchBarProps {
  onQueryChange: (query: string) => void;
}

const SearchBar = ({onQueryChange}: SearchBarProps) => {
  const [input, setInput] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => onQueryChange(input), 500);
    return () => clearTimeout(timer);
  }, [input, onQueryChange])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInput(e.target.value);
  };

  return (
    <input
      type="text"
      value={input}
      onChange={handleInputChange}
      placeholder="Search by address, city, or zip"
      className="w-64 rounded border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder-gray-400 shadow focus:outline-none focus:border-gray-500"
    />
  );
}

export default SearchBar