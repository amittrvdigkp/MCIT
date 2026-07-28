import { useEffect, useState } from 'react'
import api from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Plus } from 'lucide-react'

export default function IDCards() {
  const [idCards, setIdCards] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchIDCards()
  }, [])

  const fetchIDCards = async () => {
    try {
      const response = await api.get('/idcards')
      setIdCards(response.data.data)
    } catch (error) {
      console.error('Error fetching ID cards:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div>Loading...</div>

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">ID Cards</h1>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Issue ID Card
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Issued ID Cards</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Card No</TableHead>
                <TableHead>Student</TableHead>
                <TableHead>Course</TableHead>
                <TableHead>Issue Date</TableHead>
                <TableHead>Expiry Date</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {idCards.map((card) => (
                <TableRow key={card._id}>
                  <TableCell>{card.cardNumber}</TableCell>
                  <TableCell>{card.student?.name}</TableCell>
                  <TableCell>{card.course?.name}</TableCell>
                  <TableCell>{new Date(card.issueDate).toLocaleDateString()}</TableCell>
                  <TableCell>{card.expiryDate ? new Date(card.expiryDate).toLocaleDateString() : '-'}</TableCell>
                  <TableCell className="capitalize">{card.status}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
