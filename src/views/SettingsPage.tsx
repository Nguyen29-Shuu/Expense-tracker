import {type Setting ,type Currency,type Theme} from '../models/Setting'

interface SettingsPageProps{
    settings:Setting;
    onUpdateSettings:(newSetting:Setting)=>void
}

function SettingsPage(props: SettingsPageProps){

    


    return(
        <div>
            <h1>Settings</h1>
            <p>Manage your application preferences</p>
            <form action="">
                <div className='form-group'>
                    <label htmlFor="Currency">Currency</label>
                    <select name="Currency" id="Currency" value={props.settings.currency}
                    onChange={(e)=>props.onUpdateSettings({
                        ...props.settings,
                        currency:e.target.value as Currency
                    })}>
                        <option value="VND">VND</option>
                        <option value="USD">USD</option>
                        <option value="EUR">EUR</option>
                    </select>
                </div>

                <div className='form-group'>
                    <label htmlFor="Theme">Theme</label>
                    <select name="Theme" id="Theme" value={props.settings.theme}
                    onChange={(e)=>props.onUpdateSettings({
                        ...props.settings,
                        theme:e.target.value as Theme
                    })}>
                        <option value="light">light</option>
                        <option value="dark">dark</option>
                    </select>
                </div>
            </form>
        </div>
    )
}

export default SettingsPage