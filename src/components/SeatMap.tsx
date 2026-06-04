'use client';

interface Seat {
  id: number;
  no_kursi: string;
  isAvailable: boolean;
  gerbong?: {
    nama_gerbong: string;
  };
}

interface SeatMapProps {
  seats: Seat[];
  onSeatSelect: (seatId: number, seatNumber: string) => void;
  selectedSeats: number[];
}

export default function SeatMap({ seats, onSeatSelect, selectedSeats }: SeatMapProps) {
  const getSeatColor = (seat: Seat) => {
    if (selectedSeats.includes(seat.id)) return 'bg-success text-white';
    if (!seat.isAvailable) return 'bg-gray-400 cursor-not-allowed';
    return 'bg-primary hover:bg-secondary text-white';
  };

  // Group seats by gerbong
  const groupedSeats = seats.reduce((acc, seat) => {
    const gerbongName = seat.gerbong?.nama_gerbong || 'Gerbong 1';
    if (!acc[gerbongName]) {
      acc[gerbongName] = [];
    }
    acc[gerbongName].push(seat);
    return acc;
  }, {} as Record<string, Seat[]>);

  return (
    <div className="space-y-6">
      {Object.entries(groupedSeats).map(([gerbongName, gerbongSeats]) => (
        <div key={gerbongName}>
          <h3 className="text-lg font-semibold mb-3 text-primary">{gerbongName}</h3>
          <div className="grid grid-cols-4 gap-3 p-4 bg-gray-100 rounded-lg">
            {gerbongSeats.map((seat) => (
              <button
                key={seat.id}
                onClick={() => seat.isAvailable && onSeatSelect(seat.id, seat.no_kursi)}
                disabled={!seat.isAvailable}
                className={`p-3 rounded-lg font-semibold transition-all duration-300 transform hover:scale-105 ${getSeatColor(seat)}`}
              >
                {seat.no_kursi}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}