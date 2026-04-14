import {createBrowserRouter} from 'react-router-dom'
import {APP_URL} from '@/configs/app-url.config'
import {SpriteSheetPageLazy, MainLayoutLazy} from './lazy-components'

const router = createBrowserRouter([
	{
		path: APP_URL.HOME,
		element: <MainLayoutLazy children={<SpriteSheetPageLazy />} />,
	},
])

export default router
