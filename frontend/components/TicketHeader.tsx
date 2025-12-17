import Button from '@/components/ui/Button';

interface Ticket {
    status: 'open' | 'closed' | 'in-progress';
    priority: 'low' | 'medium' | 'high';
}

interface TicketHeaderProps {
    ticket: Ticket;
    userRole: string;
    isEditing: boolean;
    onEdit: () => void;
    onSave: () => void;
    onCancel: () => void;
    onDelete: () => void;
}

export default function TicketHeader({
    ticket,
    userRole,
    isEditing,
    onEdit,
    onSave,
    onCancel,
    onDelete
}: TicketHeaderProps) {
    return (
        <div className="flex justify-between items-start mb-6">
            {/* Status and Priority Badges */}
            <div className="flex gap-2">
                <span className={`px-3 py-1 rounded text-sm font-semibold
                    ${ticket.status === 'open' ? 'bg-green-100 text-green-800' :
                        ticket.status === 'closed' ? 'bg-gray-100 text-gray-800' :
                            'bg-blue-100 text-blue-800'}`}>
                    {ticket.status.toUpperCase()}
                </span>
                <span className={`px-3 py-1 rounded text-sm font-semibold
                    ${ticket.priority === 'high' ? 'bg-red-100 text-red-800' :
                        ticket.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-gray-100 text-gray-800'}`}>
                    {ticket.priority.toUpperCase()} PRIORITY
                </span>
            </div>

            {/* Action Buttons - Admin Only */}
            {userRole === 'admin' && (
                <div className="flex gap-2">
                    {!isEditing ? (
                        <>
                            <Button onClick={onEdit} variant="secondary">Edit</Button>
                            <Button onClick={onDelete} variant="secondary">Delete</Button>
                        </>
                    ) : (
                        <>
                            <Button onClick={onSave}>Save</Button>
                            <Button onClick={onCancel} variant="secondary">Cancel</Button>
                        </>
                    )}
                </div>
            )}
        </div>
    );
}
