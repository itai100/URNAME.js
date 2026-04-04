--[[
	WARNING: Heads up! This script has not been verified by ScriptBlox. Use at your own risk!
]]
local Fluent = loadstring(game:HttpGet("https://github.com/dawid-scripts/Fluent/releases/latest/download/main.lua"))()
local SaveManager = loadstring(game:HttpGet("https://raw.githubusercontent.com/dawid-scripts/Fluent/master/Addons/SaveManager.lua"))()
local InterfaceManager = loadstring(game:HttpGet("https://raw.githubusercontent.com/dawid-scripts/Fluent/master/Addons/InterfaceManager.lua"))()

local Window = Fluent:CreateWindow({
    Title = "Be a Lucky Block",
    SubTitle = "by Phemonaz",
    TabWidth = 160,
    Size = UDim2.fromOffset(550, 430),
    Acrylic = false,
    Theme = "Darker",
    MinimizeKey = Enum.KeyCode.LeftControl
})

local Tabs = {
    Main = Window:AddTab({ Title = "Main", Icon = "box" }),
    Upgrades = Window:AddTab({ Title = "Upgrades", Icon = "gauge" }),
    Brainrots = Window:AddTab({ Title = "Brainrots", Icon = "bot" }),
    Stats = Window:AddTab({ Title = "Stats", Icon = "chart-column" }),
    Settings = Window:AddTab({ Title = "Settings", Icon = "settings" })
}

local Options = Fluent.Options

do
--// SERVICES
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Players = game:GetService("Players")
local player = Players.LocalPlayer

--// AUTO CLAIM PLAYTIME
local claimGift = ReplicatedStorage:WaitForChild("Packages"):WaitForChild("_Index")
:WaitForChild("sleitnick_knit@1.7.0"):WaitForChild("knit")
:WaitForChild("Services"):WaitForChild("PlaytimeRewardService")
:WaitForChild("RF"):WaitForChild("ClaimGift")

local autoClaiming = false
Tabs.Main:AddToggle("ACPR", {Title = "Auto Claim Playtime Rewards"}):OnChanged(function(state)
    autoClaiming = state
    task.spawn(function()
        while autoClaiming do
            for i = 1, 12 do
                pcall(function() claimGift:InvokeServer(i) end)
                task.wait(0.25)
            end
            task.wait(1)
        end
    end)
end)

--// AUTO REBIRTH
local rebirth = ReplicatedStorage:WaitForChild("Packages"):WaitForChild("_Index")
:WaitForChild("sleitnick_knit@1.7.0"):WaitForChild("knit")
:WaitForChild("Services"):WaitForChild("RebirthService")
:WaitForChild("RF"):WaitForChild("Rebirth")

local rebirthRun = false
Tabs.Main:AddToggle("AR", {Title = "Auto Rebirth"}):OnChanged(function(v)
    rebirthRun = v
    task.spawn(function()
        while rebirthRun do
            pcall(function() rebirth:InvokeServer() end)
            task.wait(1)
        end
    end)
end)

--// REMOVE BOSS DETECTORS (BASE15)
local storedParts = {}
local folder = workspace:WaitForChild("BossTouchDetectors")

Tabs.Brainrots:AddToggle("RBTD", {
    Title = "Remove Bad Boss Touch Detectors"
}):OnChanged(function(state)
    if state then
        storedParts = {}
        for _, obj in ipairs(folder:GetChildren()) do
            if obj.Name ~= "base15" then
                table.insert(storedParts, obj)
                obj.Parent = nil
            end
        end
    else
        for _, obj in ipairs(storedParts) do
            obj.Parent = folder
        end
        storedParts = {}
    end
end)

--// TELEPORT TO END (BASE15)
Tabs.Brainrots:AddButton({
    Title = "Teleport to End",
    Callback = function()
        local models = workspace:WaitForChild("RunningModels")
        local target = workspace:WaitForChild("CollectZones"):WaitForChild("base15")

        for _, obj in ipairs(models:GetChildren()) do
            if obj:IsA("Model") and obj.PrimaryPart then
                obj:SetPrimaryPartCFrame(target.CFrame)
            end
        end
    end
})

--// AUTO FARM (BASE15)
local farming = false

Tabs.Brainrots:AddToggle("AutoFarm", {
    Title = "Auto Farm Best Brainrots"
}):OnChanged(function(v)
    farming = v

    task.spawn(function()
        while farming do
            local char = player.Character or player.CharacterAdded:Wait()
            local root = char:WaitForChild("HumanoidRootPart")
            local humanoid = char:WaitForChild("Humanoid")

            local models = workspace:WaitForChild("RunningModels")
            local target = workspace:WaitForChild("CollectZones"):WaitForChild("base15")

            root.CFrame = CFrame.new(715,39,-2122)
            task.wait(0.3)
            humanoid:MoveTo(Vector3.new(710,39,-2122))

            local myModel
            repeat
                task.wait(0.3)
                for _, m in ipairs(models:GetChildren()) do
                    if m:IsA("Model") and m:GetAttribute("OwnerId") == player.UserId then
                        myModel = m
                        break
                    end
                end
            until myModel or not farming

            if not farming then break end

            if myModel and myModel.PrimaryPart then
                myModel:SetPrimaryPartCFrame(target.CFrame)
                task.wait(0.7)
                myModel:SetPrimaryPartCFrame(target.CFrame * CFrame.new(0,-5,0))
            end

            repeat task.wait(0.3)
            until not myModel or myModel.Parent ~= models or not farming
        end
    end)
end)

--// SAVE SYSTEM
SaveManager:SetLibrary(Fluent)
InterfaceManager:SetLibrary(Fluent)
InterfaceManager:BuildInterfaceSection(Tabs.Settings)
SaveManager:BuildConfigSection(Tabs.Settings)

Window:SelectTab(1)
end
