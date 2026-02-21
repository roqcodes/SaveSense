import EventCard from '@/components/cards/EventCard';
import FoodCard from '@/components/cards/FoodCard';
import GeneralCard from '@/components/cards/GeneralCard';
import ProductCard from '@/components/cards/ProductCard';
import TravelCard from '@/components/cards/TravelCard';
import WatchlistCard from '@/components/cards/WatchlistCard';
import { AnalysisResult } from '@/types/analysis';
import React from 'react';

interface AnalysisCardProps {
    analysis: AnalysisResult;
}

const AnalysisCard: React.FC<AnalysisCardProps> = ({ analysis }) => {
    switch (analysis.intent_type) {
        case 'event':
            return <EventCard data={analysis} />;
        case 'product':
            return <ProductCard data={analysis} />;
        case 'travel':
            return <TravelCard data={analysis} />;
        case 'food':
            return <FoodCard data={analysis} />;
        case 'watchlist':
            return <WatchlistCard data={analysis} />;
        case 'general':
        default:
            return <GeneralCard data={analysis} />;
    }
};

export default AnalysisCard;
