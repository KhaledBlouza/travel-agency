import React from 'react';
import { useParams } from 'react-router-dom';

const HotelDetailsPage = () => {
  const { id } = useParams();

  return (
    <div>
      <h1>Hotel Details</h1>
      <p>Showing details for hotel ID: {id}</p>
      <p>Hotel details content goes here...</p>
    </div>
  );
};

export default HotelDetailsPage;