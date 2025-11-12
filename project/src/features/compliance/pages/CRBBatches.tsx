import React from 'react';
import ListCRBBatches from '../crb/pages/ListCRBBatches';

// Wrapper page so the route is clean and compatible with fast-refresh
const CRBBatches: React.FC = () => {
  return <ListCRBBatches />;
};

export default CRBBatches;
