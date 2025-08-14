"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { Copy, ExternalLink, Database, Code, Zap, Shield, Globe, Brain } from "lucide-react"
import { toast } from "sonner"

const codeExamples = {
  javascript: {
    connect: `// Initialize SkyDB Client
const SkyDB = require('skydb-client');

const client = new SkyDB({
  apiKey: 'your-api-key',
  endpoint: 'https://api.skydb.dev'
});`,

    insert: `// Insert a document
const result = await client.db('myapp').collection('users').insertOne({
  name: 'John Doe',
  email: 'john@example.com',
  age: 30,
  tags: ['developer', 'javascript']
});

console.log('Inserted ID:', result.insertedId);`,

    find: `// Find documents with query
const users = await client.db('myapp').collection('users').find({
  age: { $gte: 25 },
  tags: { $in: ['developer'] }
}).limit(10).toArray();

console.log('Found users:', users);`,

    aggregate: `// Aggregation pipeline
const stats = await client.db('myapp').collection('users').aggregate([
  { $match: { age: { $gte: 18 } } },
  { $group: { 
    _id: '$department', 
    avgAge: { $avg: '$age' },
    count: { $sum: 1 }
  }},
  { $sort: { count: -1 } }
]).toArray();`,
  },

  python: {
    connect: `# Initialize SkyDB Client
from skydb import SkyDBClient

client = SkyDBClient(
    api_key='your-api-key',
    endpoint='https://api.skydb.dev'
)`,

    insert: `# Insert a document
result = client.db('myapp').collection('users').insert_one({
    'name': 'John Doe',
    'email': 'john@example.com',
    'age': 30,
    'tags': ['developer', 'python']
})

print(f'Inserted ID: {result.inserted_id}')`,

    find: `# Find documents with query
users = client.db('myapp').collection('users').find({
    'age': {'$gte': 25},
    'tags': {'$in': ['developer']}
}).limit(10).to_list()

print(f'Found users: {users}')`,

    aggregate: `# Aggregation pipeline
stats = client.db('myapp').collection('users').aggregate([
    {'$match': {'age': {'$gte': 18}}},
    {'$group': {
        '_id': '$department',
        'avgAge': {'$avg': '$age'},
        'count': {'$sum': 1}
    }},
    {'$sort': {'count': -1}}
]).to_list()`,
  },

  curl: {
    connect: `# Set your API key
export SKYDB_API_KEY="your-api-key"`,

    insert: `# Insert a document
curl -X POST "https://api.skydb.dev/db/myapp/users" \\
  -H "Authorization: Bearer $SKYDB_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "age": 30,
    "tags": ["developer", "api"]
  }'`,

    find: `# Find documents
curl -X GET "https://api.skydb.dev/db/myapp/users?filter={\"age\":{\\"\\$gte\\":25}}&limit=10" \\
  -H "Authorization: Bearer $SKYDB_API_KEY"`,

    aggregate: `# Aggregation pipeline
curl -X POST "https://api.skydb.dev/db/myapp/users/aggregate" \\
  -H "Authorization: Bearer $SKYDB_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "pipeline": [
      {"$match": {"age": {"$gte": 18}}},
      {"$group": {"_id": "$department", "avgAge": {"$avg": "$age"}}},
      {"$sort": {"avgAge": -1}}
    ]
  }'`,
  },
}

export default function DocsPage() {
  const [selectedLanguage, setSelectedLanguage] = useState("javascript")
  const [activeSection, setActiveSection] = useState("getting-started")

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    toast({
      title: "Copied!",
      description: "Code copied to clipboard",
    })
  }

  const sections = [
    { id: "getting-started", title: "Getting Started", icon: Zap },
    { id: "authentication", title: "Authentication", icon: Shield },
    { id: "crud-operations", title: "CRUD Operations", icon: Database },
    { id: "query-operators", title: "Query Operators", icon: Code },
    { id: "aggregation", title: "Aggregation", icon: Brain },
    { id: "advanced-features", title: "Advanced Features", icon: Globe },
    { id: "skybin-storage", title: "SkyBin Storage", icon: Database },
    { id: "real-time", title: "Real-time Features", icon: Zap },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
            SkyDB Developer Documentation
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Complete guide to building applications with SkyDB - the modern JSON database with MongoDB-compatible API
            and advanced features
          </p>
          <div className="flex items-center justify-center gap-4 mt-6">
            <Badge variant="secondary" className="text-sm">
              MongoDB Compatible
            </Badge>
            <Badge variant="secondary" className="text-sm">
              Real-time Updates
            </Badge>
            <Badge variant="secondary" className="text-sm">
              File Storage
            </Badge>
            <Badge variant="secondary" className="text-sm">
              Geospatial Queries
            </Badge>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar Navigation */}
          <div className="lg:col-span-1">
            <Card className="sticky top-8">
              <CardHeader>
                <CardTitle className="text-lg">Documentation</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <ScrollArea className="h-[600px]">
                  <div className="space-y-1 p-4">
                    {sections.map((section) => {
                      const Icon = section.icon
                      return (
                        <Button
                          key={section.id}
                          variant={activeSection === section.id ? "default" : "ghost"}
                          className="w-full justify-start"
                          onClick={() => setActiveSection(section.id)}
                        >
                          <Icon className="mr-2 h-4 w-4" />
                          {section.title}
                        </Button>
                      )
                    })}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            <div className="space-y-8">
              {/* Getting Started */}
              {activeSection === "getting-started" && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Zap className="h-5 w-5" />
                      Getting Started
                    </CardTitle>
                    <CardDescription>Quick start guide to begin using SkyDB in your applications</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div>
                      <h3 className="text-lg font-semibold mb-3">What is SkyDB?</h3>
                      <p className="text-muted-foreground mb-4">
                        SkyDB is a modern JSON database that combines the simplicity of MongoDB with advanced features
                        like real-time updates, file storage (SkyBin), geospatial queries, and enterprise-grade
                        security. Built for developers who need a powerful, scalable database without the complexity.
                      </p>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                        <div className="p-4 border rounded-lg">
                          <h4 className="font-semibold text-green-600 mb-2">✓ MongoDB Compatible</h4>
                          <p className="text-sm text-muted-foreground">Use familiar MongoDB syntax and operations</p>
                        </div>
                        <div className="p-4 border rounded-lg">
                          <h4 className="font-semibold text-blue-600 mb-2">⚡ Real-time Updates</h4>
                          <p className="text-sm text-muted-foreground">WebSocket live queries and change streams</p>
                        </div>
                        <div className="p-4 border rounded-lg">
                          <h4 className="font-semibold text-purple-600 mb-2">🗄️ File Storage</h4>
                          <p className="text-sm text-muted-foreground">Integrated SkyBin for files and media</p>
                        </div>
                        <div className="p-4 border rounded-lg">
                          <h4 className="font-semibold text-orange-600 mb-2">🌍 Geospatial</h4>
                          <p className="text-sm text-muted-foreground">Location-based queries and indexing</p>
                        </div>
                      </div>
                    </div>

                    <Separator />

                    <div>
                      <h3 className="text-lg font-semibold mb-3">Quick Setup</h3>
                      <div className="space-y-4">
                        <div>
                          <h4 className="font-medium mb-2">1. Get Your API Key</h4>
                          <p className="text-sm text-muted-foreground mb-2">
                            Sign up and get your API key from the dashboard
                          </p>
                          <Button variant="outline" size="sm">
                            <ExternalLink className="mr-2 h-4 w-4" />
                            Get API Key
                          </Button>
                        </div>

                        <div>
                          <h4 className="font-medium mb-2">2. Install Client Library</h4>
                          <Tabs value={selectedLanguage} onValueChange={setSelectedLanguage}>
                            <TabsList>
                              <TabsTrigger value="javascript">JavaScript</TabsTrigger>
                              <TabsTrigger value="python">Python</TabsTrigger>
                              <TabsTrigger value="curl">cURL</TabsTrigger>
                            </TabsList>
                            <TabsContent value="javascript" className="mt-4">
                              <div className="relative">
                                <pre className="bg-slate-900 text-slate-100 p-4 rounded-lg overflow-x-auto">
                                  <code>npm install skydb-client</code>
                                </pre>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="absolute top-2 right-2"
                                  onClick={() => copyToClipboard("npm install skydb-client")}
                                >
                                  <Copy className="h-4 w-4" />
                                </Button>
                              </div>
                            </TabsContent>
                            <TabsContent value="python" className="mt-4">
                              <div className="relative">
                                <pre className="bg-slate-900 text-slate-100 p-4 rounded-lg overflow-x-auto">
                                  <code>pip install skydb-python</code>
                                </pre>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="absolute top-2 right-2"
                                  onClick={() => copyToClipboard("pip install skydb-python")}
                                >
                                  <Copy className="h-4 w-4" />
                                </Button>
                              </div>
                            </TabsContent>
                            <TabsContent value="curl" className="mt-4">
                              <div className="relative">
                                <pre className="bg-slate-900 text-slate-100 p-4 rounded-lg overflow-x-auto">
                                  <code>curl -X GET https://api.skydb.dev/health</code>
                                </pre>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="absolute top-2 right-2"
                                  onClick={() => copyToClipboard("curl -X GET https://api.skydb.dev/health")}
                                >
                                  <Copy className="h-4 w-4" />
                                </Button>
                              </div>
                            </TabsContent>
                          </Tabs>
                        </div>

                        <div>
                          <h4 className="font-medium mb-2">3. Initialize Client</h4>
                          <div className="relative">
                            <pre className="bg-slate-900 text-slate-100 p-4 rounded-lg overflow-x-auto">
                              <code>{codeExamples[selectedLanguage as keyof typeof codeExamples].connect}</code>
                            </pre>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="absolute top-2 right-2"
                              onClick={() =>
                                copyToClipboard(codeExamples[selectedLanguage as keyof typeof codeExamples].connect)
                              }
                            >
                              <Copy className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Authentication */}
              {activeSection === "authentication" && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Shield className="h-5 w-5" />
                      Authentication & Security
                    </CardTitle>
                    <CardDescription>
                      Secure your SkyDB applications with API keys and role-based access control
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div>
                      <h3 className="text-lg font-semibold mb-3">API Key Authentication</h3>
                      <p className="text-muted-foreground mb-4">
                        SkyDB uses API keys for authentication. Each key can have specific permissions and rate limits.
                      </p>

                      <div className="space-y-4">
                        <div>
                          <h4 className="font-medium mb-2">API Key Types</h4>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="p-4 border rounded-lg">
                              <Badge variant="default" className="mb-2">
                                Read Only
                              </Badge>
                              <p className="text-sm text-muted-foreground">Only read operations allowed</p>
                            </div>
                            <div className="p-4 border rounded-lg">
                              <Badge variant="secondary" className="mb-2">
                                Read Write
                              </Badge>
                              <p className="text-sm text-muted-foreground">Full CRUD operations</p>
                            </div>
                            <div className="p-4 border rounded-lg">
                              <Badge variant="destructive" className="mb-2">
                                Admin
                              </Badge>
                              <p className="text-sm text-muted-foreground">Full access including schema changes</p>
                            </div>
                          </div>
                        </div>

                        <div>
                          <h4 className="font-medium mb-2">Using API Keys</h4>
                          <div className="relative">
                            <pre className="bg-slate-900 text-slate-100 p-4 rounded-lg overflow-x-auto">
                              <code>{`// In headers
Authorization: Bearer sk_live_1234567890abcdef

// Or in query params
?api_key=sk_live_1234567890abcdef`}</code>
                            </pre>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="absolute top-2 right-2"
                              onClick={() => copyToClipboard("Authorization: Bearer sk_live_1234567890abcdef")}
                            >
                              <Copy className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>

                    <Separator />

                    <div>
                      <h3 className="text-lg font-semibold mb-3">Role-Based Access Control (RBAC)</h3>
                      <p className="text-muted-foreground mb-4">
                        Control access to databases, collections, and even individual documents with fine-grained
                        permissions.
                      </p>

                      <div className="relative">
                        <pre className="bg-slate-900 text-slate-100 p-4 rounded-lg overflow-x-auto">
                          <code>{`// Set document-level permissions
await client.db('myapp').collection('users').insertOne({
  name: 'John Doe',
  email: 'john@example.com',
  _permissions: {
    read: ['user:john', 'role:admin'],
    write: ['user:john'],
    delete: ['role:admin']
  }
});`}</code>
                        </pre>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="absolute top-2 right-2"
                          onClick={() =>
                            copyToClipboard(`await client.db('myapp').collection('users').insertOne({
  name: 'John Doe',
  email: 'john@example.com',
  _permissions: {
    read: ['user:john', 'role:admin'],
    write: ['user:john'],
    delete: ['role:admin']
  }
});`)
                          }
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* CRUD Operations */}
              {activeSection === "crud-operations" && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Database className="h-5 w-5" />
                      CRUD Operations
                    </CardTitle>
                    <CardDescription>
                      Create, Read, Update, and Delete operations with MongoDB-compatible syntax
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <Tabs value={selectedLanguage} onValueChange={setSelectedLanguage}>
                      <TabsList>
                        <TabsTrigger value="javascript">JavaScript</TabsTrigger>
                        <TabsTrigger value="python">Python</TabsTrigger>
                        <TabsTrigger value="curl">cURL</TabsTrigger>
                      </TabsList>

                      <TabsContent value={selectedLanguage} className="space-y-6">
                        <div>
                          <h3 className="text-lg font-semibold mb-3">Insert Operations</h3>
                          <div className="relative">
                            <pre className="bg-slate-900 text-slate-100 p-4 rounded-lg overflow-x-auto">
                              <code>{codeExamples[selectedLanguage as keyof typeof codeExamples].insert}</code>
                            </pre>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="absolute top-2 right-2"
                              onClick={() =>
                                copyToClipboard(codeExamples[selectedLanguage as keyof typeof codeExamples].insert)
                              }
                            >
                              <Copy className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>

                        <div>
                          <h3 className="text-lg font-semibold mb-3">Find Operations</h3>
                          <div className="relative">
                            <pre className="bg-slate-900 text-slate-100 p-4 rounded-lg overflow-x-auto">
                              <code>{codeExamples[selectedLanguage as keyof typeof codeExamples].find}</code>
                            </pre>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="absolute top-2 right-2"
                              onClick={() =>
                                copyToClipboard(codeExamples[selectedLanguage as keyof typeof codeExamples].find)
                              }
                            >
                              <Copy className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>

                        <div>
                          <h3 className="text-lg font-semibold mb-3">Update Operations</h3>
                          <div className="relative">
                            <pre className="bg-slate-900 text-slate-100 p-4 rounded-lg overflow-x-auto">
                              <code>
                                {selectedLanguage === "javascript"
                                  ? `// Update single document
const result = await client.db('myapp').collection('users').updateOne(
  { email: 'john@example.com' },
  { 
    $set: { age: 31, lastLogin: new Date() },
    $push: { tags: 'senior' }
  }
);

// Update multiple documents
await client.db('myapp').collection('users').updateMany(
  { department: 'engineering' },
  { $set: { bonus: true } }
);`
                                  : selectedLanguage === "python"
                                    ? `# Update single document
result = client.db('myapp').collection('users').update_one(
    {'email': 'john@example.com'},
    {
        '$set': {'age': 31, 'lastLogin': datetime.now()},
        '$push': {'tags': 'senior'}
    }
)

# Update multiple documents
client.db('myapp').collection('users').update_many(
    {'department': 'engineering'},
    {'$set': {'bonus': True}}
)`
                                    : `# Update single document
curl -X PUT "https://api.skydb.dev/db/myapp/users" \\
  -H "Authorization: Bearer $SKYDB_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "filter": {"email": "john@example.com"},
    "update": {
      "$set": {"age": 31, "lastLogin": "2024-01-01T00:00:00Z"},
      "$push": {"tags": "senior"}
    }
  }'`}
                              </code>
                            </pre>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="absolute top-2 right-2"
                              onClick={() =>
                                copyToClipboard(
                                  selectedLanguage === "javascript"
                                    ? `const result = await client.db('myapp').collection('users').updateOne(
  { email: 'john@example.com' },
  { 
    $set: { age: 31, lastLogin: new Date() },
    $push: { tags: 'senior' }
  }
);`
                                    : "Update code example",
                                )
                              }
                            >
                              <Copy className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </TabsContent>
                    </Tabs>
                  </CardContent>
                </Card>
              )}

              {/* Query Operators */}
              {activeSection === "query-operators" && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Code className="h-5 w-5" />
                      Query Operators
                    </CardTitle>
                    <CardDescription>
                      Powerful query operators for complex data filtering and manipulation
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <h3 className="text-lg font-semibold mb-3">Comparison Operators</h3>
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <Badge variant="outline">$eq</Badge>
                            <span className="text-sm">Equal to</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline">$ne</Badge>
                            <span className="text-sm">Not equal to</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline">$gt</Badge>
                            <span className="text-sm">Greater than</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline">$gte</Badge>
                            <span className="text-sm">Greater than or equal</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline">$lt</Badge>
                            <span className="text-sm">Less than</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline">$lte</Badge>
                            <span className="text-sm">Less than or equal</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline">$in</Badge>
                            <span className="text-sm">In array</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline">$nin</Badge>
                            <span className="text-sm">Not in array</span>
                          </div>
                        </div>
                      </div>

                      <div>
                        <h3 className="text-lg font-semibold mb-3">Logical Operators</h3>
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <Badge variant="outline">$and</Badge>
                            <span className="text-sm">Logical AND</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline">$or</Badge>
                            <span className="text-sm">Logical OR</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline">$not</Badge>
                            <span className="text-sm">Logical NOT</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline">$nor</Badge>
                            <span className="text-sm">Logical NOR</span>
                          </div>
                        </div>

                        <h3 className="text-lg font-semibold mb-3 mt-6">Element Operators</h3>
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <Badge variant="outline">$exists</Badge>
                            <span className="text-sm">Field exists</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline">$type</Badge>
                            <span className="text-sm">Field type check</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <Separator />

                    <div>
                      <h3 className="text-lg font-semibold mb-3">Query Examples</h3>
                      <div className="relative">
                        <pre className="bg-slate-900 text-slate-100 p-4 rounded-lg overflow-x-auto">
                          <code>{`// Complex query with multiple operators
const results = await client.db('myapp').collection('products').find({
  $and: [
    { price: { $gte: 10, $lte: 100 } },
    { category: { $in: ['electronics', 'books'] } },
    { $or: [
      { rating: { $gte: 4.5 } },
      { featured: true }
    ]},
    { tags: { $exists: true, $ne: [] } }
  ]
}).sort({ price: 1 }).limit(20).toArray();

// Text search with regex
const searchResults = await client.db('myapp').collection('articles').find({
  title: { $regex: /javascript/i },
  publishedAt: { $gte: new Date('2024-01-01') }
});

// Array operations
const usersByTags = await client.db('myapp').collection('users').find({
  tags: { 
    $all: ['developer', 'javascript'],
    $size: { $gte: 3 }
  }
});`}</code>
                        </pre>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="absolute top-2 right-2"
                          onClick={() =>
                            copyToClipboard(`const results = await client.db('myapp').collection('products').find({
  $and: [
    { price: { $gte: 10, $lte: 100 } },
    { category: { $in: ['electronics', 'books'] } }
  ]
});`)
                          }
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Aggregation */}
              {activeSection === "aggregation" && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Brain className="h-5 w-5" />
                      Aggregation Pipeline
                    </CardTitle>
                    <CardDescription>Powerful data processing and analytics with aggregation pipelines</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div>
                      <h3 className="text-lg font-semibold mb-3">Pipeline Stages</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="p-4 border rounded-lg">
                          <Badge variant="default" className="mb-2">
                            $match
                          </Badge>
                          <p className="text-sm text-muted-foreground">Filter documents</p>
                        </div>
                        <div className="p-4 border rounded-lg">
                          <Badge variant="default" className="mb-2">
                            $group
                          </Badge>
                          <p className="text-sm text-muted-foreground">Group by fields</p>
                        </div>
                        <div className="p-4 border rounded-lg">
                          <Badge variant="default" className="mb-2">
                            $sort
                          </Badge>
                          <p className="text-sm text-muted-foreground">Sort results</p>
                        </div>
                        <div className="p-4 border rounded-lg">
                          <Badge variant="default" className="mb-2">
                            $project
                          </Badge>
                          <p className="text-sm text-muted-foreground">Reshape documents</p>
                        </div>
                        <div className="p-4 border rounded-lg">
                          <Badge variant="default" className="mb-2">
                            $lookup
                          </Badge>
                          <p className="text-sm text-muted-foreground">Join collections</p>
                        </div>
                        <div className="p-4 border rounded-lg">
                          <Badge variant="default" className="mb-2">
                            $unwind
                          </Badge>
                          <p className="text-sm text-muted-foreground">Flatten arrays</p>
                        </div>
                      </div>
                    </div>

                    <Separator />

                    <div>
                      <h3 className="text-lg font-semibold mb-3">Aggregation Examples</h3>
                      <div className="relative">
                        <pre className="bg-slate-900 text-slate-100 p-4 rounded-lg overflow-x-auto">
                          <code>{codeExamples[selectedLanguage as keyof typeof codeExamples].aggregate}</code>
                        </pre>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="absolute top-2 right-2"
                          onClick={() =>
                            copyToClipboard(codeExamples[selectedLanguage as keyof typeof codeExamples].aggregate)
                          }
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-lg font-semibold mb-3">Advanced Aggregation</h3>
                      <div className="relative">
                        <pre className="bg-slate-900 text-slate-100 p-4 rounded-lg overflow-x-auto">
                          <code>{`// Complex aggregation with joins and calculations
const salesReport = await client.db('ecommerce').collection('orders').aggregate([
  // Match orders from last 30 days
  { $match: { 
    createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
    status: 'completed'
  }},
  
  // Join with products collection
  { $lookup: {
    from: 'products',
    localField: 'productId',
    foreignField: '_id',
    as: 'product'
  }},
  
  // Unwind product array
  { $unwind: '$product' },
  
  // Group by category and calculate metrics
  { $group: {
    _id: '$product.category',
    totalSales: { $sum: '$amount' },
    orderCount: { $sum: 1 },
    avgOrderValue: { $avg: '$amount' },
    topProduct: { $first: '$product.name' }
  }},
  
  // Sort by total sales
  { $sort: { totalSales: -1 } },
  
  // Add calculated fields
  { $addFields: {
    salesGrowth: { $multiply: ['$totalSales', 0.1] }
  }}
]).toArray();`}</code>
                        </pre>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="absolute top-2 right-2"
                          onClick={() => copyToClipboard("// Complex aggregation example")}
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Advanced Features */}
              {activeSection === "advanced-features" && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Globe className="h-5 w-5" />
                      Advanced Features
                    </CardTitle>
                    <CardDescription>
                      Explore SkyDB's advanced capabilities including geospatial queries, time-series, and more
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div>
                      <h3 className="text-lg font-semibold mb-3">Geospatial Queries</h3>
                      <p className="text-muted-foreground mb-4">
                        Find locations, calculate distances, and perform spatial operations with built-in geospatial
                        support.
                      </p>
                      <div className="relative">
                        <pre className="bg-slate-900 text-slate-100 p-4 rounded-lg overflow-x-auto">
                          <code>{`// Find nearby restaurants within 5km
const nearbyRestaurants = await client.db('maps').collection('restaurants').find({
  location: {
    $near: {
      $geometry: { type: 'Point', coordinates: [-73.9857, 40.7484] },
      $maxDistance: 5000 // 5km in meters
    }
  }
}).toArray();

// Find all stores within a polygon area
const storesInArea = await client.db('retail').collection('stores').find({
  location: {
    $geoWithin: {
      $geometry: {
        type: 'Polygon',
        coordinates: [[
          [-74.0, 40.7], [-74.0, 40.8],
          [-73.9, 40.8], [-73.9, 40.7], [-74.0, 40.7]
        ]]
      }
    }
  }
});

// Create geospatial index for better performance
await client.db('maps').collection('restaurants').createIndex({
  location: '2dsphere'
});`}</code>
                        </pre>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="absolute top-2 right-2"
                          onClick={() => copyToClipboard("// Geospatial query example")}
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    <Separator />

                    <div>
                      <h3 className="text-lg font-semibold mb-3">Time-Series Collections</h3>
                      <p className="text-muted-foreground mb-4">
                        Optimized storage and querying for time-based data like metrics, logs, and sensor readings.
                      </p>
                      <div className="relative">
                        <pre className="bg-slate-900 text-slate-100 p-4 rounded-lg overflow-x-auto">
                          <code>{`// Create time-series collection
await client.db('monitoring').createCollection('metrics', {
  timeseries: {
    timeField: 'timestamp',
    metaField: 'metadata',
    granularity: 'minutes'
  }
});

// Insert time-series data
await client.db('monitoring').collection('metrics').insertMany([
  {
    timestamp: new Date(),
    metadata: { server: 'web-01', region: 'us-east' },
    cpu: 45.2,
    memory: 78.5,
    disk: 23.1
  },
  {
    timestamp: new Date(),
    metadata: { server: 'web-02', region: 'us-east' },
    cpu: 52.1,
    memory: 82.3,
    disk: 19.8
  }
]);

// Query time-series data with aggregation
const avgMetrics = await client.db('monitoring').collection('metrics').aggregate([
  { $match: { 
    timestamp: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
  }},
  { $group: {
    _id: {
      server: '$metadata.server',
      hour: { $dateToString: { format: '%Y-%m-%d-%H', date: '$timestamp' }}
    },
    avgCpu: { $avg: '$cpu' },
    avgMemory: { $avg: '$memory' },
    maxCpu: { $max: '$cpu' }
  }}
]).toArray();`}</code>
                        </pre>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="absolute top-2 right-2"
                          onClick={() => copyToClipboard("// Time-series example")}
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    <Separator />

                    <div>
                      <h3 className="text-lg font-semibold mb-3">Document Versioning & Soft Delete</h3>
                      <p className="text-muted-foreground mb-4">
                        Track document history and implement soft delete with built-in versioning support.
                      </p>
                      <div className="relative">
                        <pre className="bg-slate-900 text-slate-100 p-4 rounded-lg overflow-x-auto">
                          <code>{`// Enable versioning on collection
await client.db('cms').collection('articles').createIndex({
  _id: 1, _version: 1
});

// Insert with versioning
await client.db('cms').collection('articles').insertOne({
  title: 'My Article',
  content: 'Original content',
  _versioning: true
});

// Update creates new version
await client.db('cms').collection('articles').updateOne(
  { title: 'My Article' },
  { $set: { content: 'Updated content' } }
);

// Get document history
const versions = await client.db('cms').collection('articles').find({
  _originalId: ObjectId('...'),
  _deleted: { $ne: true }
}).sort({ _version: -1 }).toArray();

// Soft delete
await client.db('cms').collection('articles').updateOne(
  { _id: ObjectId('...') },
  { 
    $set: { 
      _deleted: true, 
      _deletedAt: new Date(),
      _deletedBy: 'user123'
    }
  }
);

// Find non-deleted documents
const activeArticles = await client.db('cms').collection('articles').find({
  _deleted: { $ne: true }
}).toArray();`}</code>
                        </pre>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="absolute top-2 right-2"
                          onClick={() => copyToClipboard("// Versioning example")}
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Real-time Features */}
              {activeSection === "real-time" && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Zap className="h-5 w-5" />
                      Real-time Features
                    </CardTitle>
                    <CardDescription>
                      Build reactive applications with change streams and WebSocket live queries
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div>
                      <h3 className="text-lg font-semibold mb-3">Change Streams</h3>
                      <p className="text-muted-foreground mb-4">
                        Listen to real-time changes in your collections and react to data modifications instantly.
                      </p>
                      <div className="relative">
                        <pre className="bg-slate-900 text-slate-100 p-4 rounded-lg overflow-x-auto">
                          <code>{`// Watch for changes in a collection
const changeStream = client.db('chat').collection('messages').watch();

changeStream.on('change', (change) => {
  console.log('Change detected:', change);
  
  switch(change.operationType) {
    case 'insert':
      console.log('New message:', change.fullDocument);
      // Notify connected users
      notifyUsers(change.fullDocument);
      break;
      
    case 'update':
      console.log('Message updated:', change.documentKey);
      // Update UI
      updateMessageInUI(change.documentKey._id, change.updateDescription);
      break;
      
    case 'delete':
      console.log('Message deleted:', change.documentKey);
      // Remove from UI
      removeMessageFromUI(change.documentKey._id);
      break;
  }
});

// Watch with filters
const filteredStream = client.db('ecommerce').collection('orders').watch([
  { $match: { 
    'fullDocument.status': 'pending',
    'fullDocument.priority': 'high'
  }}
]);

// Watch specific operations
const insertStream = client.db('logs').collection('events').watch([
  { $match: { operationType: 'insert' }}
]);`}</code>
                        </pre>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="absolute top-2 right-2"
                          onClick={() => copyToClipboard("// Change streams example")}
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    <Separator />

                    <div>
                      <h3 className="text-lg font-semibold mb-3">WebSocket Live Queries</h3>
                      <p className="text-muted-foreground mb-4">
                        Subscribe to query results and get real-time updates when matching documents change.
                      </p>
                      <div className="relative">
                        <pre className="bg-slate-900 text-slate-100 p-4 rounded-lg overflow-x-auto">
                          <code>{`// Frontend: Subscribe to live query
const socket = new WebSocket('wss://api.skydb.dev/live');

socket.onopen = () => {
  // Subscribe to live query
  socket.send(JSON.stringify({
    type: 'subscribe',
    database: 'social',
    collection: 'posts',
    query: { 
      author: 'john_doe',
      published: true 
    },
    options: { 
      sort: { createdAt: -1 },
      limit: 20 
    }
  }));
};

socket.onmessage = (event) => {
  const data = JSON.parse(event.data);
  
  switch(data.type) {
    case 'initial':
      // Initial query results
      displayPosts(data.documents);
      break;
      
    case 'added':
      // New document matches query
      addPostToUI(data.document);
      break;
      
    case 'changed':
      // Existing document updated
      updatePostInUI(data.document);
      break;
      
    case 'removed':
      // Document no longer matches
      removePostFromUI(data.documentId);
      break;
  }
};

// React Hook for live queries
function useLiveQuery(database, collection, query, options = {}) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    const socket = new WebSocket('wss://api.skydb.dev/live');
    
    socket.onopen = () => {
      socket.send(JSON.stringify({
        type: 'subscribe',
        database,
        collection,
        query,
        options
      }));
    };
    
    socket.onmessage = (event) => {
      const message = JSON.parse(event.data);
      
      if (message.type === 'initial') {
        setData(message.documents);
        setLoading(false);
      } else if (message.type === 'added') {
        setData(prev => [message.document, ...prev]);
      } else if (message.type === 'changed') {
        setData(prev => prev.map(doc => 
          doc._id === message.document._id ? message.document : doc
        ));
      } else if (message.type === 'removed') {
        setData(prev => prev.filter(doc => doc._id !== message.documentId));
      }
    };
    
    return () => socket.close();
  }, [database, collection, JSON.stringify(query), JSON.stringify(options)]);
  
  return { data, loading };
}`}</code>
                        </pre>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="absolute top-2 right-2"
                          onClick={() => copyToClipboard("// WebSocket live queries example")}
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
