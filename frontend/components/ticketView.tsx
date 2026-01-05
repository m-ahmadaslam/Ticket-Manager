interface Ticket {
    title: string;
    description: string;
    status: 'open' | 'closed' | 'in-progress';
    priority: 'low' | 'medium' | 'high';
    deadline: string;
    createdAt?: string;
    assignedUsers?: any[];
}

interface TicketViewProps {
    ticket: Ticket;
}

export default function TicketView({ ticket }: TicketViewProps) {
    return (
        <>
            <h1 className="text-3xl font-bold text-gray-900 mb-4">{ticket.title}</h1>

            <div className="mb-6">
                <h2 className="text-sm font-semibold text-gray-500 uppercase mb-2">Description</h2>
                <p className="text-gray-700 whitespace-pre-wrap">
                    {ticket.description || 'No description provided'}
                </p>
            </div>

            <div className="mb-6">
                <h2 className="text-sm font-semibold text-gray-500 uppercase mb-2">Deadline</h2>
                <p className="text-gray-700">
                    {new Date(ticket.deadline).toLocaleDateString('en-US', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                    })}
                </p>
            </div>

            <div className="mb-6">
                <h2 className="text-sm font-semibold text-gray-500 uppercase mb-2">Assigned To</h2>
                {ticket.assignedUsers && ticket.assignedUsers.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                        {ticket.assignedUsers.map((user: any) => (
                            <div key={user.id} className="flex items-center gap-2 bg-blue-50 px-3 py-1.5 rounded-full border border-blue-100">
                                <div className="h-6 w-6 rounded-full bg-blue-200 text-blue-700 flex items-center justify-center text-xs font-bold">
                                    {user.name.charAt(0).toUpperCase()}
                                </div>
                                <span className="text-sm text-gray-700">{user.name}</span>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-gray-500 text-sm italic">Unassigned</p>
                )}
            </div>

            {ticket.createdAt && (
                <div className="text-sm text-gray-400 pt-6 border-t border-gray-200">
                    Created on {new Date(ticket.createdAt).toLocaleDateString()}
                </div>
            )}
        </>
    );
}
