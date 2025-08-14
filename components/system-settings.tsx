"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Switch } from "@/components/ui/switch"
import { Settings, Shield, Mail, Database, Globe, AlertTriangle } from "lucide-react"

export function SystemSettings() {
  const [settings, setSettings] = useState({
    general: {
      siteName: "SkyDB",
      siteUrl: "https://skydb.example.com",
      supportEmail: "support@skydb.example.com",
      maintenanceMode: false,
    },
    security: {
      requireEmailVerification: true,
      enableTwoFactor: true,
      sessionTimeout: 24,
      maxLoginAttempts: 5,
    },
    api: {
      defaultRateLimit: 1000,
      maxRequestSize: 10,
      enableCors: true,
      corsOrigins: "*",
    },
    email: {
      provider: "smtp",
      smtpHost: "smtp.gmail.com",
      smtpPort: 587,
      smtpUser: "",
      smtpPassword: "",
    },
    backup: {
      autoBackup: true,
      backupFrequency: "daily",
      retentionDays: 30,
      backupLocation: "local",
    },
  })

  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState("")

  const handleSaveSettings = async (section: string) => {
    setLoading(true)
    try {
      // Mock API call
      await new Promise((resolve) => setTimeout(resolve, 1000))
      setMessage(`${section} settings saved successfully!`)
    } catch (error) {
      setMessage("Failed to save settings")
    } finally {
      setLoading(false)
      setTimeout(() => setMessage(""), 3000)
    }
  }

  const handleTestEmail = async () => {
    setLoading(true)
    try {
      await new Promise((resolve) => setTimeout(resolve, 2000))
      setMessage("Test email sent successfully!")
    } catch (error) {
      setMessage("Failed to send test email")
    } finally {
      setLoading(false)
      setTimeout(() => setMessage(""), 3000)
    }
  }

  const handleBackupNow = async () => {
    setLoading(true)
    try {
      await new Promise((resolve) => setTimeout(resolve, 3000))
      setMessage("Backup completed successfully!")
    } catch (error) {
      setMessage("Backup failed")
    } finally {
      setLoading(false)
      setTimeout(() => setMessage(""), 3000)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold">System Settings</h2>
        <p className="text-gray-600">Configure platform settings and preferences</p>
      </div>

      {message && (
        <Alert>
          <AlertDescription>{message}</AlertDescription>
        </Alert>
      )}

      {/* General Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            General Settings
          </CardTitle>
          <CardDescription>Basic platform configuration</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="siteName">Site Name</Label>
              <Input
                id="siteName"
                value={settings.general.siteName}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    general: { ...settings.general, siteName: e.target.value },
                  })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="siteUrl">Site URL</Label>
              <Input
                id="siteUrl"
                value={settings.general.siteUrl}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    general: { ...settings.general, siteUrl: e.target.value },
                  })
                }
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="supportEmail">Support Email</Label>
            <Input
              id="supportEmail"
              type="email"
              value={settings.general.supportEmail}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  general: { ...settings.general, supportEmail: e.target.value },
                })
              }
            />
          </div>
          <div className="flex items-center justify-between p-4 border rounded-lg">
            <div>
              <h4 className="font-medium">Maintenance Mode</h4>
              <p className="text-sm text-gray-600">Temporarily disable the platform for maintenance</p>
            </div>
            <Switch
              checked={settings.general.maintenanceMode}
              onCheckedChange={(checked) =>
                setSettings({
                  ...settings,
                  general: { ...settings.general, maintenanceMode: checked },
                })
              }
            />
          </div>
          <Button onClick={() => handleSaveSettings("General")} disabled={loading}>
            {loading ? "Saving..." : "Save General Settings"}
          </Button>
        </CardContent>
      </Card>

      {/* Security Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Security Settings
          </CardTitle>
          <CardDescription>Configure security and authentication settings</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-4 border rounded-lg">
            <div>
              <h4 className="font-medium">Require Email Verification</h4>
              <p className="text-sm text-gray-600">Users must verify their email before accessing the platform</p>
            </div>
            <Switch
              checked={settings.security.requireEmailVerification}
              onCheckedChange={(checked) =>
                setSettings({
                  ...settings,
                  security: { ...settings.security, requireEmailVerification: checked },
                })
              }
            />
          </div>
          <div className="flex items-center justify-between p-4 border rounded-lg">
            <div>
              <h4 className="font-medium">Enable Two-Factor Authentication</h4>
              <p className="text-sm text-gray-600">Allow users to enable 2FA for additional security</p>
            </div>
            <Switch
              checked={settings.security.enableTwoFactor}
              onCheckedChange={(checked) =>
                setSettings({
                  ...settings,
                  security: { ...settings.security, enableTwoFactor: checked },
                })
              }
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="sessionTimeout">Session Timeout (hours)</Label>
              <Input
                id="sessionTimeout"
                type="number"
                value={settings.security.sessionTimeout}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    security: { ...settings.security, sessionTimeout: Number.parseInt(e.target.value) || 24 },
                  })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="maxLoginAttempts">Max Login Attempts</Label>
              <Input
                id="maxLoginAttempts"
                type="number"
                value={settings.security.maxLoginAttempts}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    security: { ...settings.security, maxLoginAttempts: Number.parseInt(e.target.value) || 5 },
                  })
                }
              />
            </div>
          </div>
          <Button onClick={() => handleSaveSettings("Security")} disabled={loading}>
            {loading ? "Saving..." : "Save Security Settings"}
          </Button>
        </CardContent>
      </Card>

      {/* API Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="h-5 w-5" />
            API Settings
          </CardTitle>
          <CardDescription>Configure API limits and CORS settings</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="defaultRateLimit">Default Rate Limit (per hour)</Label>
              <Input
                id="defaultRateLimit"
                type="number"
                value={settings.api.defaultRateLimit}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    api: { ...settings.api, defaultRateLimit: Number.parseInt(e.target.value) || 1000 },
                  })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="maxRequestSize">Max Request Size (MB)</Label>
              <Input
                id="maxRequestSize"
                type="number"
                value={settings.api.maxRequestSize}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    api: { ...settings.api, maxRequestSize: Number.parseInt(e.target.value) || 10 },
                  })
                }
              />
            </div>
          </div>
          <div className="flex items-center justify-between p-4 border rounded-lg">
            <div>
              <h4 className="font-medium">Enable CORS</h4>
              <p className="text-sm text-gray-600">Allow cross-origin requests to the API</p>
            </div>
            <Switch
              checked={settings.api.enableCors}
              onCheckedChange={(checked) =>
                setSettings({
                  ...settings,
                  api: { ...settings.api, enableCors: checked },
                })
              }
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="corsOrigins">CORS Origins</Label>
            <Input
              id="corsOrigins"
              placeholder="https://example.com, https://app.example.com"
              value={settings.api.corsOrigins}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  api: { ...settings.api, corsOrigins: e.target.value },
                })
              }
            />
            <p className="text-xs text-gray-500">Use * for all origins or comma-separated list of domains</p>
          </div>
          <Button onClick={() => handleSaveSettings("API")} disabled={loading}>
            {loading ? "Saving..." : "Save API Settings"}
          </Button>
        </CardContent>
      </Card>

      {/* Email Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5" />
            Email Settings
          </CardTitle>
          <CardDescription>Configure email delivery settings</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="smtpHost">SMTP Host</Label>
              <Input
                id="smtpHost"
                value={settings.email.smtpHost}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    email: { ...settings.email, smtpHost: e.target.value },
                  })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="smtpPort">SMTP Port</Label>
              <Input
                id="smtpPort"
                type="number"
                value={settings.email.smtpPort}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    email: { ...settings.email, smtpPort: Number.parseInt(e.target.value) || 587 },
                  })
                }
              />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="smtpUser">SMTP Username</Label>
              <Input
                id="smtpUser"
                value={settings.email.smtpUser}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    email: { ...settings.email, smtpUser: e.target.value },
                  })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="smtpPassword">SMTP Password</Label>
              <Input
                id="smtpPassword"
                type="password"
                value={settings.email.smtpPassword}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    email: { ...settings.email, smtpPassword: e.target.value },
                  })
                }
              />
            </div>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => handleSaveSettings("Email")} disabled={loading}>
              {loading ? "Saving..." : "Save Email Settings"}
            </Button>
            <Button variant="outline" onClick={handleTestEmail} disabled={loading}>
              {loading ? "Testing..." : "Send Test Email"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Backup Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-5 w-5" />
            Backup Settings
          </CardTitle>
          <CardDescription>Configure automatic backups and data retention</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-4 border rounded-lg">
            <div>
              <h4 className="font-medium">Automatic Backups</h4>
              <p className="text-sm text-gray-600">Enable scheduled backups of all data</p>
            </div>
            <Switch
              checked={settings.backup.autoBackup}
              onCheckedChange={(checked) =>
                setSettings({
                  ...settings,
                  backup: { ...settings.backup, autoBackup: checked },
                })
              }
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="backupFrequency">Backup Frequency</Label>
              <select
                id="backupFrequency"
                className="w-full p-2 border rounded-md"
                value={settings.backup.backupFrequency}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    backup: { ...settings.backup, backupFrequency: e.target.value },
                  })
                }
              >
                <option value="hourly">Hourly</option>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="retentionDays">Retention Period (days)</Label>
              <Input
                id="retentionDays"
                type="number"
                value={settings.backup.retentionDays}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    backup: { ...settings.backup, retentionDays: Number.parseInt(e.target.value) || 30 },
                  })
                }
              />
            </div>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => handleSaveSettings("Backup")} disabled={loading}>
              {loading ? "Saving..." : "Save Backup Settings"}
            </Button>
            <Button variant="outline" onClick={handleBackupNow} disabled={loading}>
              {loading ? "Creating Backup..." : "Backup Now"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Danger Zone */}
      <Card className="border-red-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-red-600">
            <AlertTriangle className="h-5 w-5" />
            Danger Zone
          </CardTitle>
          <CardDescription>Irreversible and destructive actions</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-4 border border-red-200 rounded-lg bg-red-50">
            <div>
              <h4 className="font-medium text-red-800">Reset All Settings</h4>
              <p className="text-sm text-red-600">Reset all system settings to default values</p>
            </div>
            <Button variant="destructive">Reset Settings</Button>
          </div>
          <div className="flex items-center justify-between p-4 border border-red-200 rounded-lg bg-red-50">
            <div>
              <h4 className="font-medium text-red-800">Clear All Data</h4>
              <p className="text-sm text-red-600">Permanently delete all user data and databases</p>
            </div>
            <Button variant="destructive">Clear Data</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
