import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ListingItem from '../components/ListingItem';
import  "../assets/search.css";

export default function Search() {
  const navigate = useNavigate();
  const [sidebardata, setSidebardata] = useState({
    searchTerm: '',
    type: 'all',
    parking: false,
    furnished: false,
    offer: false,
    sort: 'created_at',
    order: 'desc',
  });

  const [loading, setLoading] = useState(false);
  const [listings, setListings] = useState([]);
  const [showMore, setShowMore] = useState(false);

  useEffect(() => {
    const urlParams = new URLSearchParams(location.search);

    setSidebardata({
      searchTerm: urlParams.get('searchTerm') || '',
      type: urlParams.get('type') || 'all',
      parking: urlParams.get('parking') === 'true',
      furnished: urlParams.get('furnished') === 'true',
      offer: urlParams.get('offer') === 'true',
      sort: urlParams.get('sort') || 'created_at',
      order: urlParams.get('order') || 'desc',
    });

    const fetchListings = async () => {
      setLoading(true);
      const res = await fetch(`/api/listing/get?${urlParams.toString()}`);
      const data = await res.json();
      setListings(data);
      setShowMore(data.length > 8);
      setLoading(false);
    };

    fetchListings();
  }, [location.search]);

  const handleChange = (e) => {
    const { id, value, checked } = e.target;

    if (['all', 'rent', 'sale'].includes(id)) {
      setSidebardata({ ...sidebardata, type: id });
    }

    if (id === 'searchTerm') {
      setSidebardata({ ...sidebardata, searchTerm: value });
    }

    if (['parking', 'furnished', 'offer'].includes(id)) {
      setSidebardata({ ...sidebardata, [id]: checked });
    }

    if (id === 'sort_order') {
      const [sort, order] = value.split('_');
      setSidebardata({ ...sidebardata, sort, order });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams(sidebardata);
    navigate(`/search?${params.toString()}`);
  };

  const onShowMoreClick = async () => {
    const params = new URLSearchParams(location.search);
    params.set('startIndex', listings.length);
    const res = await fetch(`/api/listing/get?${params.toString()}`);
    const data = await res.json();
    setListings([...listings, ...data]);
    if (data.length < 9) setShowMore(false);
  };

  return (
    <div className="search-container">
      {/* Sidebar */}
      <div className="search-sidebar">
        <form className="search-form1" onSubmit={handleSubmit}>

          <div className="form-row">
            <label>Search Term:</label>
            <input
              type="text"
              id="searchTerm"
              placeholder="Search..."
              value={sidebardata.searchTerm}
              onChange={handleChange}
            />
          </div>

          <div className="form-row">
            <label>Type:</label>
            <div className="checkbox">
              <input type="checkbox" id="all" checked={sidebardata.type === 'all'} onChange={handleChange} />
              <span>Rent & Sale</span>
            </div>
            <div className="checkbox">
              <input type="checkbox" id="rent" checked={sidebardata.type === 'rent'} onChange={handleChange} />
              <span>Rent</span>
            </div>
            <div className="checkbox">
              <input type="checkbox" id="sale" checked={sidebardata.type === 'sale'} onChange={handleChange} />
              <span>Sale</span>
            </div>
            <div className="checkbox">
              <input type="checkbox" id="offer" checked={sidebardata.offer} onChange={handleChange} />
              <span>Offer</span>
            </div>
          </div>

          <div className="form-row">
            <label>Amenities:</label>
            <div className="checkbox">
              <input type="checkbox" id="parking" checked={sidebardata.parking} onChange={handleChange} />
              <span>Parking</span>
            </div>
            <div className="checkbox">
              <input type="checkbox" id="furnished" checked={sidebardata.furnished} onChange={handleChange} />
              <span>Furnished</span>
            </div>
          </div>

          <div className="form-row">
            <label>Sort:</label>
            <select id="sort_order" onChange={handleChange}>
              <option value="regularPrice_desc">Price high to low</option>
              <option value="regularPrice_asc">Price low to high</option>
              <option value="createdAt_desc">Latest</option>
              <option value="createdAt_asc">Oldest</option>
            </select>
          </div>

          <button className="search-btn">Search</button>
        </form>
      </div>

      {/* Results */}
      <div className="search-results">
        <h1>Listing results:</h1>

        <div className="listing-grid">
          {!loading && listings.length === 0 && <p>No listing found!</p>}
          {loading && <p className="loading">Loading...</p>}

          {!loading &&
            listings.map((listing) => (
              <ListingItem key={listing._id} listing={listing} />
            ))}

          {showMore && (
            <button className="show-more" onClick={onShowMoreClick}>
              Show more
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
