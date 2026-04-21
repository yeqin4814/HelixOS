import { SQLitePublicAccessRepository } from "@/lib/adapters/repositories/sqlite-public-access-repository";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/atomic/card";
import { Badge } from "@/components/atomic/badge";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/atomic/table";
import { Users, Mail, Clock, ShieldCheck } from "lucide-react";
import { format } from "date-fns";
import { EmailDigestButton } from "@/components/features/admin/email-digest-button";

export const dynamic = 'force-dynamic';

export default async function PublicAccessRequestsPage() {
  const repository = new SQLitePublicAccessRepository();
  const requests = await repository.findAll();

  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
          Public Access Requests
        </h2>
        <div className="flex items-center space-x-2">
          <EmailDigestButton requests={requests} />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-slate-900/50 border-slate-800 backdrop-blur-xl">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-400">Total Requests</CardTitle>
            <Users className="h-4 w-4 text-cyan-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{requests.length}</div>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-slate-900/50 border-slate-800 backdrop-blur-xl overflow-hidden">
        <CardHeader className="border-b border-slate-800 bg-slate-900/80">
          <CardTitle className="text-lg font-semibold flex items-center gap-2 text-white">
            <ShieldCheck className="h-5 w-5 text-green-400" />
            Inbound Leads Audit
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-slate-950/50">
              <TableRow className="border-slate-800 hover:bg-transparent">
                <TableHead className="text-slate-400 font-bold uppercase tracking-wider text-xs px-6 py-4">Requester Name</TableHead>
                <TableHead className="text-slate-400 font-bold uppercase tracking-wider text-xs px-6 py-4">Work Email</TableHead>
                <TableHead className="text-slate-400 font-bold uppercase tracking-wider text-xs px-6 py-4">Submission Date</TableHead>
                <TableHead className="text-slate-400 font-bold uppercase tracking-wider text-xs px-6 py-4">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {requests.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="h-24 text-center text-slate-500">
                    No access requests found.
                  </TableCell>
                </TableRow>
              ) : (
                requests.map((request) => (
                  <TableRow 
                    key={request.id} 
                    className="border-slate-800 hover:bg-slate-800/40 transition-colors group cursor-default"
                  >
                    <TableCell className="px-6 py-4 font-medium text-slate-200">
                      <div className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded-full bg-cyan-900/30 flex items-center justify-center text-cyan-400 font-bold text-xs ring-1 ring-cyan-500/20">
                          {request.name.charAt(0).toUpperCase()}
                        </div>
                        {request.name}
                      </div>
                    </TableCell>
                    <TableCell className="px-6 py-4">
                      <div className="flex items-center gap-2 text-slate-300">
                        <Mail className="h-3.5 w-3.5 text-slate-500" />
                        {request.email}
                      </div>
                    </TableCell>
                    <TableCell className="px-6 py-4">
                      <div className="flex items-center gap-2 text-slate-400 text-sm">
                        <Clock className="h-3.5 w-3.5 text-slate-500" />
                        {format(new Date(request.timestamp), 'MMM dd, yyyy HH:mm')}
                      </div>
                    </TableCell>
                    <TableCell className="px-6 py-4">
                      <Badge 
                        variant="outline" 
                        className={`
                          ${request.status === 'PENDING' ? 'border-yellow-500/50 text-yellow-400 bg-yellow-500/10' : 
                            request.status === 'PROCESSED' ? 'border-green-500/50 text-green-400 bg-green-500/10' : 
                            'border-slate-500/50 text-slate-400 bg-slate-500/10'}
                          px-2.5 py-0.5 rounded-full font-medium text-[10px] uppercase tracking-tighter
                        `}
                      >
                        {request.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
