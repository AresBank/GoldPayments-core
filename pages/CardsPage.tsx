
import React, { useState, useEffect, useCallback } from 'react';
import { VirtualCard as VirtualCardType } from '../types';
import { api } from '../services/mockApi';
import Card from '../components/Card';
import Button from '../components/Button';

const VirtualCard: React.FC<{ card: VirtualCardType }> = ({ card }) => {
    const formattedPan = card.pan.replace(/(.{4})/g, '$1 ').trim();
    return (
        <div className="w-full max-w-sm aspect-[1.586/1] bg-gradient-to-br from-black to-gray-900 border-2 border-gold-600 rounded-xl p-6 flex flex-col justify-between shadow-2xl text-white relative overflow-hidden">
             <div className="absolute -top-10 -right-10 w-32 h-32 border-4 border-gold-500 rounded-full opacity-20"></div>
             <div className="absolute -bottom-12 -left-8 w-40 h-40 border-2 border-gold-700 rounded-full opacity-10"></div>
            <div>
                <div className="flex justify-between items-center">
                    <h3 className="font-bold text-lg text-gold-400">GoldPayments</h3>
                    <div className="w-12 h-8 bg-gradient-to-b from-yellow-400 to-yellow-600 rounded-md"></div>
                </div>
            </div>
            <div className="text-center">
                <p className="font-mono text-xl md:text-2xl tracking-widest">{formattedPan}</p>
            </div>
            <div className="flex justify-between items-end">
                <div>
                    <p className="text-xs text-gold-300">Expires</p>
                    <p className="font-mono">{card.expiry}</p>
                </div>
                <div>
                    <p className="text-xs text-gold-300">CVV</p>
                    <p className="font-mono">{card.cvv}</p>
                </div>
            </div>
        </div>
    );
};

const CardsPage: React.FC = () => {
    const [cards, setCards] = useState<VirtualCardType[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isIssuing, setIsIssuing] = useState(false);

    const fetchCards = useCallback(async () => {
        setIsLoading(true);
        try {
            const userCards = await api.getVirtualCards();
            setCards(userCards);
        } catch (error) {
            console.error("Failed to fetch cards", error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchCards();
    }, [fetchCards]);

    const handleIssueCard = async () => {
        setIsIssuing(true);
        try {
            await api.issueVirtualCard();
            fetchCards(); // Refetch cards to show the new one
        } catch (error) {
            console.error("Failed to issue card", error);
        } finally {
            setIsIssuing(false);
        }
    };
    
    return (
        <div className="space-y-8">
            <Card>
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
                    <h2 className="text-2xl font-bold text-gold-400 mb-4 md:mb-0">Virtual Cards</h2>
                    <div className="w-full md:w-auto">
                      <Button onClick={handleIssueCard} isLoading={isIssuing}>Issue New Card</Button>
                    </div>
                </div>
            </Card>

            {isLoading ? (
                <div className="text-center text-gold-400">Loading Cards...</div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {cards.length > 0 ? (
                        cards.map(card => <VirtualCard key={card.id} card={card} />)
                    ) : (
                        <Card className="lg:col-span-2 text-center">
                            <p className="text-gray-400">You haven't issued any virtual cards yet.</p>
                        </Card>
                    )}
                </div>
            )}
        </div>
    );
};

export default CardsPage;
