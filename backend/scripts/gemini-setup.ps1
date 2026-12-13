Add-Type -AssemblyName System.Windows.Forms
$path = Join-Path $PSScriptRoot '../.env'
$form = New-Object System.Windows.Forms.Form
$form.Text = 'Roomie - Gemini API'
$form.StartPosition = 'CenterScreen'
$form.ClientSize = New-Object System.Drawing.Size(480,155)
$label = New-Object System.Windows.Forms.Label
$label.SetBounds(18,15,450,35)
$label.Text = 'Nhap khoa Gemini moi. Roomie se kiem tra voi Google va luu vao backend/.env tren may nay.'
$box = New-Object System.Windows.Forms.TextBox
$box.SetBounds(18,52,442,26)
$box.UseSystemPasswordChar = $true
$button = New-Object System.Windows.Forms.Button
$button.SetBounds(310,100,150,32)
$button.Text = 'Kiem tra va luu'
$form.Controls.AddRange(@($label,$box,$button))
$form.AcceptButton = $button
$button.Add_Click({
  $key = $box.Text.Trim()
  if ($key -notmatch '^[A-Za-z0-9._-]{20,200}$') { $label.Text = 'Khoa khong dung dinh dang.'; return }
  $button.Enabled = $false
  try {
    $config = [IO.File]::ReadAllText($path)
    $model = 'gemini-3.1-flash-lite'
    if ($config -match '(?m)^GEMINI_MODEL=([a-zA-Z0-9.-]+)') { $model = $Matches[1] }
    $uri = "https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent"
    $data = '{"contents":[{"parts":[{"text":"Reply OK"}]}]}'
    $reply = Invoke-RestMethod -Method Post -Uri $uri -Headers @{'x-goog-api-key'=$key} -ContentType 'application/json' -Body $data -TimeoutSec 15 -MaximumRedirection 0 -ErrorAction Stop
    if (!$reply.candidates) { throw 'No candidates' }
    if ($config -match '(?m)^GEMINI_API_KEY=') {
      $config = $config -replace '(?m)^GEMINI_API_KEY=[^\r\n]*',("GEMINI_API_KEY=" + $key)
    } else { $config += "`nGEMINI_API_KEY=$key`n" }
    [IO.File]::WriteAllText($path,$config,[Text.UTF8Encoding]::new($false))
    $box.Clear()
    [void][System.Windows.Forms.MessageBox]::Show('Gemini OK. Da luu khoa vao backend/.env.', 'Roomie')
    $form.Close()
  } catch {
    $label.Text = 'Chua luu. Kiem tra khoa, ket noi va han muc Gemini. HTTP ' + [string]$_.Exception.Response.StatusCode
  } finally { $button.Enabled = $true }
})
[void]$form.ShowDialog()
$form.Dispose()
